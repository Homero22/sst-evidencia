import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as QRCode from 'qrcode';
import { Router } from '@angular/router';
import { API_URL } from '../core/api';
import { AuthService } from '../core/auth.service';

interface Stats {
  attempts: number; passed: number; failed: number; workers: number; passRate: number | null;
  byTraining: { id: string; title: string; attempts: number; passed: number }[];
  frequentErrors: { scenarioId: string; title: string; errors: number }[];
  hunts: number;
  missedHazards: { label: string; misses: number; pct: number }[];
}

interface Training { id: string; title: string; accessToken: string; passThresholdPct: number }

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule],
  template: `
    <header>
      <h1>Panel</h1>
      <button (click)="logout()">Salir</button>
    </header>
    @if (error()) { <p class="err">{{ error() }}</p> }
    <h2>Capacitaciones</h2>
    <form class="new" (ngSubmit)="create()">
      <input name="t" [(ngModel)]="newTitle" placeholder="Nombre (ej. Inducción taller - abril)" required minlength="3" />
      <select name="tpl" [(ngModel)]="newTemplate">
        <option value="cazador-peligros">Cazador de peligros (taller)</option>
        <option value="jerarquia-controles">Jerarquía de controles</option>
      </select>
      <button [disabled]="creating()">Crear</button>
    </form>
    @for (t of trainings(); track t.id) {
      <div class="tr">
        <div>
          <b>{{ t.title }}</b> <small>aprueba con {{ t.passThresholdPct }}%</small><br>
          <a [href]="link(t)" target="_blank">{{ link(t) }}</a><br>
          <button class="sm" (click)="copy(t)">Copiar enlace</button>
        </div>
        <img [src]="qrs()[t.id]" width="110" height="110" alt="QR" />
      </div>
    }
    <p><button class="sm" (click)="exportCsv()">Descargar exporte CSV</button></p>
    @if (stats(); as s) {
      <section class="kpis">
        <div><b>{{ s.workers }}</b><span>Trabajadores</span></div>
        <div><b>{{ s.attempts }}</b><span>Intentos</span></div>
        <div><b>{{ s.passRate === null ? '—' : s.passRate + '%' }}</b><span>Aprobación</span></div>
      </section>
      <h2>Por capacitación</h2>
      <table>
        <tr><th>Tema</th><th>Intentos</th><th>Aprobados</th></tr>
        @for (t of s.byTraining; track t.id) {
          <tr><td>{{ t.title }}</td><td>{{ t.attempts }}</td><td>{{ t.passed }}</td></tr>
        } @empty { <tr><td colspan="3">Aún no hay capacitaciones.</td></tr> }
      </table>
      <h2>Peligros que más se pasan por alto</h2>
      <table>
        @for (m of s.missedHazards; track m.label) {
          <tr><td>{{ m.label }}</td><td>{{ m.pct }}% no lo vio</td></tr>
        } @empty { <tr><td>Aún no hay partidas de "Cazador de peligros".</td></tr> }
      </table>
      <h2>Errores frecuentes</h2>
      <table>
        @for (e of s.frequentErrors; track e.scenarioId) {
          <tr><td>{{ e.title }}</td><td>{{ e.errors }}</td></tr>
        } @empty { <tr><td>Sin errores registrados.</td></tr> }
      </table>
    }
  `,
  styles: `
    :host { display: block; max-width: 800px; margin: 0 auto; padding: 16px; font-family: system-ui, sans-serif }
    header { display: flex; justify-content: space-between; align-items: center }
    .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 16px 0 }
    .kpis div { border: 1px solid #ddd; border-radius: 8px; padding: 16px; text-align: center }
    .kpis b { display: block; font-size: 28px } .kpis span { color: #666; font-size: 13px }
    .new { display: flex; gap: 8px; margin: 8px 0 } .new input { flex: 1; padding: 8px } .new select { padding: 8px }
    .tr { display: flex; justify-content: space-between; gap: 12px; border: 1px solid #ddd; border-radius: 8px; padding: 12px; margin: 8px 0 }
    .sm { padding: 4px 10px; margin-top: 4px }
    table { width: 100%; border-collapse: collapse } td, th { text-align: left; padding: 8px; border-bottom: 1px solid #eee }
    .err { color: #b00020 }
  `,
})
export class Dashboard {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);
  stats = signal<Stats | null>(null);
  error = signal('');

  trainings = signal<Training[]>([]);
  qrs = signal<Record<string, string>>({});
  newTitle = '';
  newTemplate = 'cazador-peligros';
  creating = signal(false);

  link(t: Training) { return `${location.origin}/c/${t.accessToken}`; }
  copy(t: Training) { navigator.clipboard?.writeText(this.link(t)); }

  private async load() {
    this.http.get<Stats>(`${API_URL}/stats`).subscribe({
      next: (s) => this.stats.set(s),
      error: () => this.error.set('No se pudieron cargar las estadísticas'),
    });
    this.http.get<Training[]>(`${API_URL}/trainings`).subscribe(async (list) => {
      this.trainings.set(list);
      const q: Record<string, string> = {};
      for (const t of list) q[t.id] = await QRCode.toDataURL(this.link(t), { margin: 1, width: 220 });
      this.qrs.set(q);
    });
  }

  create() {
    this.creating.set(true);
    this.http.post(`${API_URL}/trainings`, { title: this.newTitle, template: this.newTemplate }).subscribe({
      next: () => { this.newTitle = ''; this.creating.set(false); this.load(); },
      error: () => { this.error.set('No se pudo crear la capacitación'); this.creating.set(false); },
    });
  }

  exportCsv() {
    this.http.get(`${API_URL}/trainings/export.csv`, { responseType: 'blob' }).subscribe((b) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'capacitaciones.csv'; a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  constructor() {
    this.load();
  }

  logout() { this.auth.logout(); this.router.navigate(['/login']); }
}
