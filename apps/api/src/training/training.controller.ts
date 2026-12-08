import { Body, Controller, Get, Header, Param, Post, Req, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { AnswerDto, CreateTrainingDto, HuntDto, StartDto } from './dto';
import { TrainingService } from './training.service';

@UseGuards(JwtAuthGuard)
@Controller('trainings')
export class TrainingController {
  constructor(private s: TrainingService) {}
  @Post() create(@CurrentUser() u: AuthUser, @Body() dto: CreateTrainingDto) { return this.s.create(u.organizationId, u.userId, dto); }
  @Get() list(@CurrentUser() u: AuthUser) { return this.s.list(u.organizationId); }
  @Get('export.csv') @Header('Content-Type', 'text/csv; charset=utf-8')
  exportCsv(@CurrentUser() u: AuthUser) { return this.s.exportCsv(u.organizationId); }
}

@Controller('public')
export class PublicController {
  constructor(private s: TrainingService) {}
  @Get('trainings/:token') info(@Param('token') t: string) { return this.s.info(t); }
  @Post('trainings/:token/start')
  start(@Param('token') t: string, @Body() dto: StartDto, @Req() req: any) {
    return this.s.start(t, dto, { ip: req.ip, ua: req.headers['user-agent'] });
  }
  @Post('attempts/:id/answer') answer(@Param('id') id: string, @Body() dto: AnswerDto) { return this.s.answer(id, dto); }
  @Post('attempts/:id/hunt') hunt(@Param('id') id: string, @Body() dto: HuntDto) { return this.s.hunt(id, dto); }
  @Post('attempts/:id/finish') finish(@Param('id') id: string) { return this.s.finish(id); }
  @Get('certificates/:code') verify(@Param('code') c: string) { return this.s.verify(c); }
}
