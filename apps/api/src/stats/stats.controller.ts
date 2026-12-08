import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { StatsService } from './stats.service';

/** Estadísticas del cliente (organización) del usuario autenticado. */
@UseGuards(JwtAuthGuard)
@Controller('stats')
export class StatsController {
  constructor(private stats: StatsService) {}
  @Get() get(@CurrentUser() u: AuthUser) { return this.stats.forOrganization(u.organizationId); }
}
