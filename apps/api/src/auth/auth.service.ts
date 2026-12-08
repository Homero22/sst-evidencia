import { ConflictException, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { GoogleDto, LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
    private ds: DataSource,
    private config: ConfigService,
  ) {}

  private google?: OAuth2Client;
  private get googleClientId() { return this.config.get<string>('GOOGLE_CLIENT_ID') || null; }

  /** Configuración pública para el login (el front no lleva el client id compilado). */
  publicConfig() { return { googleClientId: this.googleClientId }; }

  private token(u: User) {
    return { accessToken: this.jwt.sign({ sub: u.id, email: u.email, org: u.organizationId }) };
  }

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.users.exist({ where: { email } })) {
      throw new ConflictException('Ese correo ya está registrado');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.ds.transaction(async (m) => {
      const org = await m.save(m.create(Organization, { name: dto.organizationName }));
      return m.save(m.create(User, { email, passwordHash, organizationId: org.id }));
    });
    return this.token(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: dto.email.trim().toLowerCase() })
      .getOne();
    if (!user || !user.passwordHash || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    return this.token(user);
  }

  /**
   * Login con Google: se verifica el ID token con Google (firma, audiencia y correo verificado).
   * Si el correo no existe y no se envía organizationName, se pide al front que lo solicite.
   */
  async googleLogin(dto: GoogleDto) {
    const clientId = this.googleClientId;
    if (!clientId) throw new ServiceUnavailableException('El login con Google no está configurado');
    this.google ??= new OAuth2Client(clientId);
    let p;
    try {
      p = (await this.google.verifyIdToken({ idToken: dto.credential, audience: clientId })).getPayload();
    } catch {
      throw new UnauthorizedException('No se pudo verificar la cuenta de Google');
    }
    if (!p?.email || !p.email_verified) throw new UnauthorizedException('El correo de Google no está verificado');
    const email = p.email.toLowerCase();

    let user = await this.users.findOne({ where: [{ googleSub: p.sub }, { email }] });
    if (user) {
      if (user.googleSub && user.googleSub !== p.sub) throw new UnauthorizedException('La cuenta no coincide');
      user.googleSub = p.sub;
      user.name ??= p.name ?? null;
      user.picture = p.picture ?? user.picture;
      await this.users.save(user);
      return this.token(user);
    }
    if (!dto.organizationName) return { needsOrganization: true, email, name: p.name ?? null };
    user = await this.ds.transaction(async (m) => {
      const org = await m.save(m.create(Organization, { name: dto.organizationName! }));
      return m.save(m.create(User, {
        email, passwordHash: null, googleSub: p.sub, name: p.name ?? null, picture: p.picture ?? null, organizationId: org.id,
      }));
    });
    return this.token(user);
  }

  /** Perfil del usuario autenticado con su organización (cliente). */
  async me(userId: string) {
    const u = await this.users.findOne({ where: { id: userId } });
    if (!u) throw new NotFoundException();
    const org = await this.ds.getRepository(Organization).findOneByOrFail({ id: u.organizationId });
    return { id: u.id, email: u.email, name: u.name, picture: u.picture, role: u.role,
      organization: { id: org.id, name: org.name } };
  }
}
