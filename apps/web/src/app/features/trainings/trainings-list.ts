import { DatePipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { AfterViewInit, Component, inject, input, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';
import { ConfirmService } from '../../shared/confirm.service';
import { EmptyState } from '../../shared/empty-state';
import { Icon } from '../../shared/icon';
import { ListState, Page } from '../../shared/list-state';
import { PageHeader } from '../../shared/page-header';
import { Paginator } from '../../shared/paginator';
import { SearchInput } from '../../shared/search-input';
import { TEMPLATES } from '../../shared/status';
import { ToastService } from '../../shared/toast.service';
import { QrDialog } from './qr-dialog';
import { TrainingFormDialog } from './training-form-dialog';
import { TrainingRow, trainingLink } from './training.model';

@Component({
  selector: 'app-trainings-list',
  imports: [PageHeader, Icon, SearchInput, Paginator, EmptyState, RouterLink, DatePipe, TrainingFormDialog, QrDialog],
  templateUrl: './trainings-list.html',
})
export class TrainingsList implements AfterViewInit {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private router = inject(Router);
  /** ?nueva=1 abre el diálogo de creación (desde el resumen). */
  nueva = input<string>();
  form = viewChild.required(TrainingFormDialog);
  qr = viewChild.required(QrDialog);

  readonly templates = TEMPLATES;
  state = new ListState({ sort: 'createdAt', dir: 'desc' });
  data = httpResource<Page<TrainingRow>>(() => ({ url: `${API_URL}/trainings`, params: this.state.params() }));

  ngAfterViewInit() {
    if (this.nueva()) { this.form().openCreate(); this.router.navigate([], { queryParams: {}, replaceUrl: true }); }
  }

  copy(t: TrainingRow) {
    navigator.clipboard?.writeText(trainingLink(t.accessToken));
    this.toast.info('Enlace copiado');
  }

  toggle(t: TrainingRow) {
    this.http.patch(`${API_URL}/trainings/${t.id}`, { active: !t.active }).subscribe({
      next: () => { this.toast.info(t.active ? 'Capacitación desactivada: el enlace deja de funcionar' : 'Capacitación activada'); this.data.reload(); },
      error: (e) => this.toast.fromHttp(e),
    });
  }

  async remove(t: TrainingRow) {
    const ok = await this.confirm.ask({
      title: 'Eliminar capacitación', danger: true, confirmText: 'Eliminar',
      message: `Se eliminará "${t.title}". Solo es posible si nadie la ha realizado; si tiene resultados, desactívala.`,
    });
    if (!ok) return;
    this.http.delete(`${API_URL}/trainings/${t.id}`).subscribe({
      next: () => { this.toast.info('Capacitación eliminada'); this.data.reload(); },
      error: (e) => this.toast.fromHttp(e),
    });
  }

  created(r: { id: string }) { this.router.navigate(['/app/capacitaciones', r.id]); }
}
