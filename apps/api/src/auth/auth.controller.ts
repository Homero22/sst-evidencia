import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { GoogleDto, LoginDto, RegisterDto } from './auth.dto';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthUser } from './jwt.strategy';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto); }
  @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto); }
  @Post('google') google(@Body() dto: GoogleDto) { return this.auth.googleLogin(dto); }
  @Get('config') config() { return this.auth.publicConfig(); }
  @UseGuards(JwtAuthGuard) @Get('me') me(@CurrentUser() u: AuthUser) { return this.auth.me(u.userId); }
}
