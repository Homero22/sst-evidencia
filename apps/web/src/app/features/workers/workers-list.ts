import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';
import { EmptyState } from '../../shared/empty-state';
import { Icon } from '../../shared/icon';
import { ListState, Page } from '../../shared/list-state';
import { PageHeader } from '../../shared/page-header';
import { Paginator } from '../../shared/paginator';
import { SearchInput } from '../../shared/search-input';

interface WorkerRow { id: string; cedula: string; fullName: string; createdAt: string; attempts: number; passed: number; lastActivity: string | null }

@Component({
  selector: 'app-workers-list',
  imports: [PageHeader, Icon, SearchInput, Paginator, EmptyState, DatePipe, RouterLink],
  template: `
    <app-page-header title="Trabajadores" subtitle="Personas que han ingresado a alguna capacitación de tu empresa" />
    <section class="card">
      <div class="toolbar">
        <app-search-input placeholder="Buscar por nombre o cédula" [value]="state.q()" (changed)="state.search($event)" />
        @if (state.hasFilters()) { <button class="btn btn-ghost btn-sm" (click)="state.clear()"><app-icon name="close" [size]="14" /> Limpiar</button> }
        <span class="spacer"></span>
        <button class="btn btn-icon" (click)="data.reload()" aria-label="Actualizar" title="Actualizar"><app-icon name="refresh" /></button>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th><button class="sort-btn" (click)="state.toggleSort('fullName')">Nombre <app-icon [name]="state.sortIcon('fullName')" [size]="14" /></button></th>
              <th>Cédula</th>
              <th class="right">Intentos</th>
              <th class="right">Aprobados</th>
              <th><button class="sort-btn" (click)="state.toggleSort('lastActivity')">Última actividad <app-icon [name]="state.sortIcon('lastActivity')" [size]="14" /></button></th>
              <th><button class="sort-btn" (click)="state.toggleSort('createdAt')">Registro <app-icon [name]="state.sortIcon('createdAt')" [size]="14" /></button></th>
              <th class="actions">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (w of data.value()?.items ?? []; track w.id) {
              <tr>
                <td><strong>{{ w.fullName }}</strong></td>
                <td class="mono">{{ w.cedula }}</td>
                <td class="right">{{ w.attempts }}</td>
                <td class="right">{{ w.passed }}</td>
                <td class="nowrap">{{ w.lastActivity ? (w.lastActivity | date: 'dd/MM/yyyy HH:mm') : '—' }}</td>
                <td class="nowrap muted">{{ w.createdAt | date: 'dd/MM/yyyy' }}</td>
                <td class="actions">
                  <a class="btn btn-icon" title="Ver resultados" aria-label="Ver resultados" routerLink="/app/resultados" [queryParams]="{ workerId: w.id }"><app-icon name="results" /></a>
                </td>
              </tr>
            }
          </tbody>
        </table>
        @if (data.isLoading() && !data.value()) { <p class="muted" style="padding: 16px">Cargando…</p> }
        @if (data.value()?.total === 0) {
          <app-empty-state icon="workers" [title]="state.hasFilters() ? 'Sin coincidencias' : 'Aún no hay trabajadores'"
            [text]="state.hasFilters() ? 'Prueba con otra búsqueda.' : 'Se registran solos al entrar a una capacitación con su cédula.'" />
        }
      </div>
      <app-paginator [total]="data.value()?.total ?? 0" [page]="state.page()" [pageSize]="state.pageSize()"
        (pageChange)="state.page.set($event)" (sizeChange)="state.pageSize.set($event); state.page.set(1)" />
    </section>
  `,
})
export class WorkersList {
  state = new ListState({ sort: 'lastActivity', dir: 'desc' });
  data = httpResource<Page<WorkerRow>>(() => ({ url: `${API_URL}/workers`, params: this.state.params() }));
}
