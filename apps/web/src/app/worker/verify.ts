import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { API_URL } from '../core/api';

@Component({
  selector: 'app-verify',
  template: `
    <main>
      <h1>Verificación de certificado</h1>
      @if (c(); as c) {
        <p class="ok">✔ Certificado válido</p>
        <p><b>{{ c.worker }}</b><br>{{ c.topic }} · {{ c.durationMinutes }} min<br>{{ c.organization }}</p>
        <p>Nota {{ c.score }}/{{ c.maxScore }} · {{ date(c.completedAt) }}</p>
        <p class="code">{{ c.code }}</p>
      } @else if (bad()) { <p class="err">✖ Certificado no encontrado.</p> } @else { <p>Verificando…</p> }
    </main>
  `,
  styles: `main{max-width:480px;margin:0 auto;padding:16px;font-family:system-ui,sans-serif}.ok{color:#2e7d32;font-size:20px}.err{color:#b00020}.code{font-family:monospace}`,
})
export class Verify {
  c = signal<any>(null); bad = signal(false);
  constructor() {
    const code = inject(ActivatedRoute).snapshot.paramMap.get('code');
    inject(HttpClient).get(`${API_URL}/public/certificates/${code}`).subscribe({ next: (r) => this.c.set(r), error: () => this.bad.set(true) });
  }
  date(d: string) { return new Date(d).toLocaleDateString('es-EC', { dateStyle: 'long' }); }
}
