import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { API_URL } from '../../core/api';
import { Icon } from '../../shared/icon';
import { ATTEMPT_STATUS } from '../../shared/status';
import { ToastService } from '../../shared/toast.service';

/** Evidencia de un intento: datos del trabajador, consentimiento, dispositivo y cada respuesta. */
@Component({
  selector: 'app-attempt-dialog',
  imports: [Icon, DatePipe, DecimalPipe],
  template: `
    <dialog class="dialog wide" #dlg>
      <div class="dialog-header">
        <h2>Detalle del intento</h2>
        <button class="btn btn-icon" (click)="dlg.close()" aria-label="Cerrar"><app-icon name="close" /></button>
      </div>
      @if (a(); as a) {
        <div class="dialog-body">
          <dl class="dl">
            <dt>Trabajador</dt><dd><strong>{{ a.workerName }}</strong> · C.I. {{ a.cedula }}</dd>
            <dt>Capacitación</dt><dd>{{ a.trainingTitle }} <span class="muted">({{ a.topic }})</span></dd>
            <dt>Estado</dt><dd><span class="badge" [class]="status[a.status].badge">{{ status[a.status].label }}</span>
              @if (a.maxScore) { <span class="muted"> · Nota {{ a.score }}/{{ a.maxScore }} ({{ a.pct }}%)</span> }</dd>
            <dt>Inicio</dt><dd>{{ a.startedAt | date: 'dd/MM/yyyy HH:mm:ss' }}</dd>
            <dt>Fin</dt><dd>{{ a.completedAt ? (a.completedAt | date: 'dd/MM/yyyy HH:mm:ss') : '—' }}</dd>
            <dt>Consentimiento</dt><dd>{{ a.consentAt | date: 'dd/MM/yyyy HH:mm:ss' }}</dd>
            <dt>Dispositivo</dt><dd class="muted small">{{ a.ip || '—' }} · {{ a.userAgent || '—' }}</dd>
            <dt>Práctica</dt><dd>
              @if (a.practice) { Completó {{ a.practice.found }}/{{ a.practice.total }} peligros · {{ a.practice.hints }} pistas · {{ a.practice.durationMs / 1000 | number: '1.0-0' }} s }
              @else { <span class="muted">No realizó la práctica</span> }
            </dd>
            @if (a.stars !== null) {
              <dt>Estrellas</dt><dd class="stars">@for (on of [0, 1, 2]; track on) { <app-icon name="star" [size]="16" [filled]="on < a.stars" [class.on]="on < a.stars" /> }</dd>
            }
            @if (a.badges?.length) {
              <dt>Insignias</dt><dd class="badges">@for (b of a.badges; track b.id) { <span class="badge badge-primary" [title]="b.description"><app-icon [name]="b.id" [size]="12" /> {{ b.label }}</span> }</dd>
            }
            <dt>Certificado</dt><dd>
              @if (a.certificateCode) { <a [href]="'/v/' + a.certificateCode" target="_blank" class="mono">{{ a.certificateCode }}</a> } @else { — }
            </dd>
          </dl>
          <h3 class="sub">Respuestas</h3>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>#</th><th>Escenario</th><th>Detalle</th><th class="right">Puntos</th><th class="right">Tiempo</th></tr></thead>
              <tbody>
                @for (r of a.answers; track r.id) {
                  <tr>
                    <td>{{ r.position }}</td>
                    <td>{{ r.title }}</td>
                    <td class="small">
                      @if (r.kind === 'hazard_hunt') {
                        Encontró {{ r.answer.found?.length ?? 0 }} · Omitió {{ r.answer.missed?.length ?? 0 }} · Falsas alarmas {{ r.answer.falseAlarms }} · {{ r.taps }} toques
                      } @else {
                        {{ r.answer?.label }}
                      }
                    </td>
                    <td class="right nowrap"><span class="badge" [class]="r.correct ? 'badge-primary' : 'badge-tertiary'">{{ r.points }}/{{ r.maxPoints }}</span></td>
                    <td class="right nowrap muted">{{ r.elapsedMs / 1000 | number: '1.0-1' }} s</td>
                  </tr>
                } @empty { <tr><td colspan="5" class="muted">Sin respuestas registradas.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }
    </dialog>
  `,
  styles: `.stars { display: flex; gap: 2px; color: var(--border-strong) } .stars .on { color: var(--tertiary) }
    .badges { display: flex; flex-wrap: wrap; gap: 6px }
    .sub { font-size: 14px; margin: 20px 0 8px } .small { font-size: 12px } .dl dd { word-break: break-word }`,
})
export class AttemptDialog {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  status = ATTEMPT_STATUS;
  a = signal<any>(null);

  open(id: string) {
    this.http.get(`${API_URL}/attempts/${id}`).subscribe({
      next: (r) => { this.a.set(r); this.dlg().nativeElement.showModal(); },
      error: (e) => this.toast.fromHttp(e, 'No se pudo cargar el intento'),
    });
  }
}
