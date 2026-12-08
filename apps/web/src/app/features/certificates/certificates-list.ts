import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { API_URL } from '../../core/api';
import { EmptyState } from '../../shared/empty-state';
import { Icon } from '../../shared/icon';
import { ListState, Page } from '../../shared/list-state';
import { PageHeader } from '../../shared/page-header';
import { Paginator } from '../../shared/paginator';
import { SearchInput } from '../../shared/search-input';
import { ToastService } from '../../shared/toast.service';

interface CertRow { id: string; code: string; issuedAt: string; score: number; maxScore: number; workerName: string; cedula: string; trainingTitle: string; topic: string }

@Component({
  selector: 'app-certificates-list',
  imports: [PageHeader, Icon, SearchInput, Paginator, EmptyState, DatePipe],
  template: `
    <app-page-header title="Certificados" subtitle="Certificados emitidos, verificables por código o QR" />
    <section class="card">
      <div class="toolbar">
        <app-search-input placeholder="Buscar por código, nombre, cédula o capacitación" [value]="state.q()" (changed)="state.search($event)" />
        @if (state.hasFilters()) { <button class="btn btn-ghost btn-sm" (click)="state.clear()"><app-icon name="close" [size]="14" /> Limpiar</button> }
        <span class="spacer"></span>
        <button class="btn btn-icon" (click)="data.reload()" aria-label="Actualizar" title="Actualizar"><app-icon name="refresh" /></button>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Código</th>
              <th><button class="sort-btn" (click)="state.toggleSort('worker')">Trabajador <app-icon [name]="state.sortIcon('worker')" [size]="14" /></button></th>
              <th><button class="sort-btn" (click)="state.toggleSort('training')">Capacitación <app-icon [name]="state.sortIcon('training')" [size]="14" /></button></th>
              <th class="right">Nota</th>
              <th><button class="sort-btn" (click)="state.toggleSort('issuedAt')">Emitido <app-icon [name]="state.sortIcon('issuedAt')" [size]="14" /></button></th>
              <th class="actions">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (c of data.value()?.items ?? []; track c.id) {
              <tr>
                <td class="mono">{{ c.code }}</td>
                <td><strong>{{ c.workerName }}</strong><div class="muted">C.I. {{ c.cedula }}</div></td>
                <td>{{ c.trainingTitle }}<div class="muted">{{ c.topic }}</div></td>
                <td class="right">{{ c.score }}/{{ c.maxScore }}</td>
                <td class="nowrap">{{ c.issuedAt | date: 'dd/MM/yyyy HH:mm' }}</td>
                <td class="actions">
                  <button class="btn btn-icon" title="Copiar enlace de verificación" aria-label="Copiar enlace de verificación" (click)="copy(c.code)"><app-icon name="copy" /></button>
                  <a class="btn btn-icon" title="Abrir verificación" aria-label="Abrir verificación" [href]="'/v/' + c.code" target="_blank"><app-icon name="external" /></a>
                </td>
              </tr>
            }
          </tbody>
        </table>
        @if (data.isLoading() && !data.value()) { <p class="muted" style="padding: 16px">Cargando…</p> }
        @if (data.value()?.total === 0) {
          <app-empty-state icon="certificates" [title]="state.hasFilters() ? 'Sin coincidencias' : 'Aún no hay certificados'"
            [text]="state.hasFilters() ? 'Prueba con otra búsqueda.' : 'Se emiten cuando un trabajador aprueba una capacitación.'" />
        }
      </div>
      <app-paginator [total]="data.value()?.total ?? 0" [page]="state.page()" [pageSize]="state.pageSize()"
        (pageChange)="state.page.set($event)" (sizeChange)="state.pageSize.set($event); state.page.set(1)" />
    </section>
  `,
})
export class CertificatesList {
  private toast = inject(ToastService);
  state = new ListState({ sort: 'issuedAt', dir: 'desc' });
  data = httpResource<Page<CertRow>>(() => ({ url: `${API_URL}/certificates`, params: this.state.params() }));

  copy(code: string) {
    navigator.clipboard?.writeText(`${location.origin}/v/${code}`);
    this.toast.info('Enlace de verificación copiado');
  }
}
