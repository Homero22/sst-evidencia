import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { API_URL } from '../core/api';
import { Icon } from '../shared/icon';

interface Cert {
  code: string; worker: string; topic: string; organization: string; durationMinutes: number; completedAt: string;
  score: number; maxScore: number; stars: number | null; badges: { id: string; label: string }[];
}

@Component({
  selector: 'app-verify',
  imports: [Icon],
  template: `
    <header class="top"><app-icon name="logo" [size]="22" /> Verificación de certificado</header>
    <main>
      @if (c(); as c) {
        <section class="card ok">
          <div class="state"><app-icon name="verified" [size]="40" /><div><b>Certificado válido</b><span class="mono">{{ c.code }}</span></div></div>
          <dl class="dl">
            <dt>Trabajador</dt><dd>{{ c.worker }}</dd>
            <dt>Tema</dt><dd>{{ c.topic }}</dd>
            <dt>Empresa</dt><dd>{{ c.organization }}</dd>
            <dt>Duración</dt><dd>{{ c.durationMinutes }} min</dd>
            <dt>Nota</dt><dd>{{ c.score }}/{{ c.maxScore }}</dd>
            <dt>Fecha</dt><dd>{{ date(c.completedAt) }}</dd>
            @if (c.stars) {
              <dt>Estrellas</dt>
              <dd class="stars">@for (on of [0, 1, 2]; track on) { <app-icon name="star" [size]="16" [filled]="on < c.stars!" [class.on]="on < c.stars!" /> }</dd>
            }
          </dl>
          @if (c.badges.length) {
            <div class="badges">@for (b of c.badges; track b.id) { <span class="badge badge-primary">{{ b.label }}</span> }</div>
          }
        </section>
      } @else if (bad()) {
        <section class="card bad">
          <div class="state"><app-icon name="invalid" [size]="40" /><div><b>Certificado no encontrado</b><span>Revisa el código o el QR.</span></div></div>
        </section>
      } @else { <p class="muted">Verificando…</p> }
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100vh; background: var(--bg) }
    .top { display: flex; align-items: center; gap: 8px; height: 52px; padding: 0 16px; background: var(--primary); color: #fff; font-weight: 600 }
    main { max-width: 480px; margin: 0 auto; padding: 16px; font-size: 15px }
    .card { padding: 18px; border-radius: 14px }
    .state { display: flex; align-items: center; gap: 12px; margin-bottom: 16px }
    .state b { display: block; font-size: 18px } .state span { color: var(--muted); font-size: 13px }
    .ok .state app-icon { color: var(--primary) } .bad .state app-icon { color: var(--tertiary) } .bad .state { margin: 0 }
    .stars { display: flex; gap: 2px; color: var(--border-strong) } .stars .on { color: var(--tertiary) }
    .badges { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px }
  `,
})
export class Verify {
  c = signal<Cert | null>(null); bad = signal(false);
  constructor() {
    const code = inject(ActivatedRoute).snapshot.paramMap.get('code');
    inject(HttpClient).get<Cert>(`${API_URL}/public/certificates/${code}`).subscribe({ next: (r) => this.c.set(r), error: () => this.bad.set(true) });
  }
  date(d: string) { return new Date(d).toLocaleDateString('es-EC', { dateStyle: 'long' }); }
}
