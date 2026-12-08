import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';
import { EmptyState } from '../../shared/empty-state';
import { Icon } from '../../shared/icon';
import { Page } from '../../shared/list-state';
import { PageHeader } from '../../shared/page-header';
import { ATTEMPT_STATUS } from '../../shared/status';

interface Stats {
  attempts: number; passed: number; failed: number; workers: number; passRate: number | null; hunts: number;
  missedHazards: { label: string; misses: number; pct: number }[];
}

@Component({
  selector: 'app-dashboard',
  imports: [PageHeader, Icon, RouterLink, DatePipe, EmptyState],
  templateUrl: './dashboard.html',
  styles: `.bar { height: 6px; border-radius: 3px; background: var(--border); overflow: hidden; min-width: 80px }
           .bar div { height: 100%; background: var(--tertiary) } td.pct { width: 160px }`,
})
export class Dashboard {
  stats = httpResource<Stats>(() => `${API_URL}/stats`);
  recent = httpResource<Page<any>>(() => ({ url: `${API_URL}/attempts`, params: { pageSize: 6, sort: 'startedAt', dir: 'desc' } }));
  certs = httpResource<Page<any>>(() => ({ url: `${API_URL}/certificates`, params: { pageSize: 1 } }));
  status = ATTEMPT_STATUS;
}
