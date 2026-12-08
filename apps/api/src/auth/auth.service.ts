import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
    private ds: DataSource,
  ) {}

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
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    return this.token(user);
  }
}
