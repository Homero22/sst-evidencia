import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { OrgId } from '../common/org-id.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { AnswerDto, CreateTrainingDto, HuntDto, PracticeDto, StartDto, TrainingListQuery, UpdateTrainingDto } from './dto';
import { TrainingService } from './training.service';

@UseGuards(JwtAuthGuard)
@Controller('trainings')
export class TrainingController {
  constructor(private s: TrainingService) {}
  @Post() create(@CurrentUser() u: AuthUser, @Body() dto: CreateTrainingDto) { return this.s.create(u.organizationId, u.userId, dto); }
  @Get() list(@OrgId() org: string, @Query() q: TrainingListQuery) { return this.s.list(org, q); }
  @Get(':id') detail(@OrgId() org: string, @Param('id', ParseUUIDPipe) id: string) { return this.s.detail(org, id); }
  @Patch(':id') update(@OrgId() org: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTrainingDto) {
    return this.s.update(org, id, dto);
  }
  @Delete(':id') remove(@OrgId() org: string, @Param('id', ParseUUIDPipe) id: string) { return this.s.remove(org, id); }
}

@Controller('public')
export class PublicController {
  constructor(private s: TrainingService) {}
  @Get('trainings/:token') info(@Param('token') t: string) { return this.s.info(t); }
  @Post('trainings/:token/start')
  start(@Param('token') t: string, @Body() dto: StartDto, @Req() req: any) {
    return this.s.start(t, dto, { ip: req.ip, ua: req.headers['user-agent'] });
  }
  @Post('attempts/:id/answer') answer(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AnswerDto) { return this.s.answer(id, dto); }
  @Post('attempts/:id/practice') practice(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PracticeDto) { return this.s.practice(id, dto); }
  @Post('attempts/:id/hunt') hunt(@Param('id', ParseUUIDPipe) id: string, @Body() dto: HuntDto) { return this.s.hunt(id, dto); }
  @Get('attempts/:id/plant') plant(@Param('id', ParseUUIDPipe) id: string) { return this.s.plant(id); }
  @Post('attempts/:id/finish') finish(@Param('id', ParseUUIDPipe) id: string) { return this.s.finish(id); }
  @Get('certificates/:code') verify(@Param('code') c: string) { return this.s.verify(c); }
}
