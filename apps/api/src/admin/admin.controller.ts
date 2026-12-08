import { Controller, Get, Header, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ListQuery } from '../common/list-query';
import { OrgId } from '../common/org-id.decorator';
import { AttemptListQuery } from './admin.dto';
import { AdminService } from './admin.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class AdminController {
  constructor(private s: AdminService) {}

  @Get('workers') workers(@OrgId() org: string, @Query() q: ListQuery) { return this.s.workers(org, q); }

  @Get('attempts') attempts(@OrgId() org: string, @Query() q: AttemptListQuery) { return this.s.attempts(org, q); }
  @Get('attempts/export.csv') @Header('Content-Type', 'text/csv; charset=utf-8')
  attemptsCsv(@OrgId() org: string, @Query() q: AttemptListQuery) { return this.s.attemptsCsv(org, q); }
  @Get('attempts/:id') attempt(@OrgId() org: string, @Param('id', ParseUUIDPipe) id: string) { return this.s.attempt(org, id); }

  @Get('certificates') certificates(@OrgId() org: string, @Query() q: ListQuery) { return this.s.certificates(org, q); }
}
