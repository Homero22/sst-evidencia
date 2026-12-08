import { DatePipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, effect, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as QRCode from 'qrcode';
import { API_URL } from '../../core/api';
import { EmptyState } from '../../shared/empty-state';
import { Icon } from '../../shared/icon';
import { PageHeader } from '../../shared/page-header';
import { ToastService } from '../../shared/toast.service';
import { ResultsTable } from '../results/results-table';
import { QrDialog } from './qr-dialog';
import { TrainingFormDialog } from './training-form-dialog';
import { trainingLink } from './training.model';

interface TrainingDetailData {
  id: string; title: string; topic: string; accessToken: string; active: boolean; passThresholdPct: number; durationMinutes: number;
  createdAt: string; attempts: number; passed: number; failed: number; workers: number; scenarios: number;
}

@Component({
  selector: 'app-training-detail',
  imports: [PageHeader, Icon, RouterLink, DatePipe, ResultsTable, QrDialog, TrainingFormDialog, EmptyState],
  templateUrl: './training-detail.html',
  styles: `
    .back { display: inline-flex; align-items: center; gap: 4px; margin-bottom: 12px; color: var(--muted) }
    .share { display: grid; grid-template-columns: 160px 1fr; gap: 20px; align-items: center }
    .share img { width: 160px; height: 160px; border: 1px solid var(--border); border-radius: var(--radius) }
    .link { display: flex; gap: 8px; margin: 10px 0 } .link .input { flex: 1 }
    .section { margin: 24px 0 12px; font-size: 16px }
    @media (max-width: 640px) { .share { grid-template-columns: 1fr } }
  `,
})
export class TrainingDetail {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  id = input.required<string>();
  qrDialog = viewChild.required(QrDialog);
  form = viewChild.required(TrainingFormDialog);

  t = httpResource<TrainingDetailData>(() => `${API_URL}/trainings/${this.id()}`);
  qr = signal('');
  link = signal('');

  constructor() {
    effect(() => {
      const t = this.t.value();
      if (!t) return;
      this.link.set(trainingLink(t.accessToken));
      QRCode.toDataURL(this.link(), { margin: 1, width: 320, color: { dark: '#1c2430', light: '#ffffff' } }).then((u) => this.qr.set(u));
    });
  }

  copy() { navigator.clipboard?.writeText(this.link()); this.toast.info('Enlace copiado'); }

  toggle(t: TrainingDetailData) {
    this.http.patch(`${API_URL}/trainings/${t.id}`, { active: !t.active }).subscribe({
      next: () => { this.toast.info(t.active ? 'Capacitación desactivada' : 'Capacitación activada'); this.t.reload(); },
      error: (e) => this.toast.fromHttp(e),
    });
  }

  pct(a: number, b: number) { return b ? Math.round((a / b) * 100) + '%' : '—'; }
}
