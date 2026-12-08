import { DatePipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { API_URL } from '../../core/api';
import { saveBlob } from '../../shared/download';
import { EmptyState } from '../../shared/empty-state';
import { Icon } from '../../shared/icon';
import { ListState, Page } from '../../shared/list-state';
import { Paginator } from '../../shared/paginator';
import { SearchInput } from '../../shared/search-input';
import { ATTEMPT_STATUS } from '../../shared/status';
import { ToastService } from '../../shared/toast.service';
import { AttemptDialog } from './attempt-dialog';

export interface AttemptRow {
  id: string; status: string; startedAt: string; completedAt: string | null; score: number | null; maxScore: number | null; pct: number | null; stars: number | null; badges: string[] | null; practiced: boolean;
  workerId: string; workerName: string; cedula: string; trainingId: string; trainingTitle: string; topic: string; certificateCode: string | null;
}

/** Tabla de resultados reutilizable (página Resultados y detalle de capacitación). */
@Component({
  selector: 'app-results-table',
  imports: [Icon, SearchInput, Paginator, EmptyState, DatePipe, AttemptDialog],
  templateUrl: './results-table.html',
  styles: `.stars { display: inline-flex; gap: 1px; color: var(--border-strong) } .stars .on { color: var(--tertiary) }`,
})
export class ResultsTable {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  /** Filtro fijo por capacitación (oculta el selector). */
  trainingId = input<string>();
  /** Filtro inicial por trabajador (desde la lista de trabajadores). */
  workerId = input<string>();
  detail = viewChild.required(AttemptDialog);

  readonly status = ATTEMPT_STATUS;
  state = new ListState({ sort: 'startedAt', dir: 'desc' });
  private clearedWorker = signal(false);
  activeWorker = computed(() => (this.clearedWorker() ? undefined : this.workerId()));

  private fixed = computed(() => {
    const p: Record<string, string> = {};
    if (this.trainingId()) p['trainingId'] = this.trainingId()!;
    if (this.activeWorker()) p['workerId'] = this.activeWorker()!;
    return p;
  });

  data = httpResource<Page<AttemptRow>>(() => ({ url: `${API_URL}/attempts`, params: { ...this.state.params(), ...this.fixed() } }));
  trainings = httpResource<Page<{ id: string; title: string }>>(() =>
    this.trainingId() ? undefined : { url: `${API_URL}/trainings`, params: { pageSize: 100, sort: 'title', dir: 'asc' } });

  workerName = computed(() => this.data.value()?.items[0]?.workerName);

  clearWorker() { this.clearedWorker.set(true); this.state.page.set(1); }

  exportCsv() {
    this.http.get(`${API_URL}/attempts/export.csv`, { params: { ...this.state.filterParams(), ...this.fixed() }, responseType: 'blob' }).subscribe({
      next: (b) => saveBlob(b, `resultados-${new Date().toISOString().slice(0, 10)}.csv`),
      error: (e) => this.toast.fromHttp(e, 'No se pudo exportar'),
    });
  }
}
