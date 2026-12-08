import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as QRCode from 'qrcode';
import { API_URL } from '../core/api';
import { HazardHunt, Tap } from './hazard-hunt';
import { HuntData } from './hunt-game';

interface Option { id: string; label: string }
interface Scenario { id: string; kind: 'game' | 'question' | 'hazard_hunt'; title: string; icon?: string; hazard?: string; prompt: string; options?: Option[] }
interface HuntResult {
  found: number; total: number; falseAlarms: number; freeFalseAlarms: number; penalty: number; points: number; maxPoints: number;
  hazards: { id: string; label: string; type: 'condicion' | 'acto'; why: string; found: boolean }[];
}
interface Feedback { points: number; maxPoints: number; correct: boolean; feedback: string; best: { label: string } | null; ladder: { id: string; level: string; points: number }[] | null }
interface Result { passed: boolean; score: number; maxScore: number; percent: number; threshold: number; completedAt: string; certificateCode: string | null }

@Component({
  selector: 'app-worker',
  imports: [FormsModule, HazardHunt],
  template: `
    <main>
      @switch (phase()) {
        @case ('loading') { <p>Cargando…</p> }
        @case ('error') { <p class="err">{{ error() }}</p> }
        @case ('intro') {
          <h1>{{ info()?.title }}</h1>
          <p class="sub">{{ info()?.organization }} · ~{{ info()?.durationMinutes }} min</p>
          <form (ngSubmit)="start()">
            <label>Cédula <input name="c" inputmode="numeric" maxlength="10" [(ngModel)]="cedula" required /></label>
            <label>Nombres y apellidos <input name="n" [(ngModel)]="fullName" required minlength="3" /></label>
            <label class="chk"><input name="k" type="checkbox" [(ngModel)]="consent" />
              Autorizo el uso de mis datos (cédula, nombre y resultados) únicamente para registrar mi capacitación en SST.</label>
            @if (error()) { <p class="err">{{ error() }}</p> }
            <button [disabled]="busy() || !consent">Empezar</button>
          </form>
        }
        @case ('play') {
          @if (current(); as s) {
            <div class="hud"><span>⭐ {{ score() }} pts</span><span>{{ idx() + 1 }} / {{ scenarios().length }}</span></div>
            <div class="bar"><div [style.width.%]="(idx() / scenarios().length) * 100"></div></div>
            @if (s.kind === 'hazard_hunt') {
              <h2 class="hunt-title">{{ s.prompt }}</h2>
              <app-hazard-hunt [data]="asHunt(s)" (done)="huntDone(s, $event)" />
              @if (busy() && !hunt()) { <p class="sub">Calificando…</p> }
              @if (hunt(); as h) {
                <div class="fb" [class.ok]="h.points === h.maxPoints">
                  <b>Encontraste {{ h.found }} de {{ h.total }} peligros</b><br>
                  Falsas alarmas: {{ h.falseAlarms }}@if (h.penalty) { (restan {{ h.penalty }}) } · +{{ h.points }}/{{ h.maxPoints }}
                </div>
                <ul class="debrief">
                  @for (z of h.hazards; track z.id) {
                    <li [class.miss]="!z.found">
                      <b>{{ z.found ? '✅' : '⚠️' }} {{ z.label }}</b>
                      <small>{{ z.type === 'acto' ? 'Acto inseguro' : 'Condición insegura' }}</small>
                      <span>{{ z.why }}</span>
                    </li>
                  }
                </ul>
                <button class="next" (click)="next()">{{ isLast() ? 'Ver resultado' : 'Siguiente' }}</button>
              }
            } @else {
            @if (s.kind === 'game') {
              <section class="scene" [class.safe]="!!fb()">
                <div class="emoji" [class.shake]="!fb()" [class.pop]="!!fb()">{{ fb() ? (fb()!.correct ? '🎉' : '😮‍💨') : s.icon }}</div>
                <b>{{ s.title }}</b>
                <p>{{ s.hazard }}</p>
                <div class="risk">
                  <span>Riesgo</span>
                  <div class="rbar"><div class="rfill" [class.low]="risk() < 30" [class.mid]="risk() >= 30 && risk() < 60" [style.width.%]="risk()"></div></div>
                  <span>{{ risk() }}%</span>
                </div>
              </section>
            }
            <h2>{{ s.prompt }}</h2>
            @for (o of s.options ?? []; track o.id) {
              <button class="opt" [class.sel]="picked() === o.id" [class.best]="fb() && levelPts(o.id) === 10"
                [disabled]="!!fb() || busy()" (click)="choose(s, o)">
                <span>{{ o.label }}</span>
                @if (fb() && level(o.id)) { <small class="lvl">{{ level(o.id) }}</small> }
              </button>
            }
            @if (fb(); as f) {
              <div class="fb" [class.ok]="f.correct">
                <b>{{ f.correct ? '¡Excelente!' : 'Casi' }}</b> +{{ f.points }}/{{ f.maxPoints }}<br>{{ f.feedback }}
                @if (f.best) { <br><i>La mejor era: {{ f.best.label }}</i> }
              </div>
              <button class="next" (click)="next()">{{ isLast() ? 'Ver resultado' : 'Siguiente' }}</button>
            }
            }
            @if (error()) { <p class="err">{{ error() }}</p> }
          }
        }
        @case ('done') {
          @if (result(); as r) {
            @if (r.passed) {
              <section class="cert">
                <p class="eyebrow">Certificado de capacitación</p>
                <p class="stars">{{ stars(r.percent) }}</p>
                <h1>{{ fullName }}</h1>
                <p>C.I. {{ cedula }}</p>
                <p>aprobó <b>{{ info()?.topic }}</b> ({{ info()?.organization }})</p>
                <p>Nota {{ r.percent }}% · {{ fmt(r.completedAt) }}</p>
                <img [src]="qr()" width="140" height="140" alt="QR de verificación" />
                <p class="code">{{ r.certificateCode }}</p>
                <p class="sub">Verifica en {{ verifyUrl() }}</p>
              </section>
              <button class="noprint" (click)="print()">Imprimir / guardar PDF</button>
            } @else {
              <h1>Aún no alcanzas la nota 💪</h1>
              <p>Obtuviste {{ r.percent }}%; se necesita {{ r.threshold }}%.</p>
              <button (click)="retry()">Intentar de nuevo</button>
            }
          }
        }
      }
    </main>
  `,
  styles: `
    main { max-width: 480px; margin: 0 auto; padding: 16px; font-family: system-ui, sans-serif }
    .sub { color: #666; font-size: 14px } .err { color: #b00020 }
    label { display: block; margin-bottom: 12px } input:not([type=checkbox]) { display: block; width: 100%; padding: 12px; box-sizing: border-box; margin-top: 4px; font-size: 16px }
    .chk { font-size: 13px } button { width: 100%; padding: 14px; font-size: 16px; margin-top: 8px; cursor: pointer }
    .bar { height: 6px; background: #eee; border-radius: 3px } .bar div { height: 100%; background: #2e7d32; border-radius: 3px; transition: width .3s }
    .hazard { background: #fff4e5; border-radius: 8px; padding: 12px; margin: 12px 0 }
    .opt { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left; background: #fff; border: 2px solid #ccc; border-radius: 12px; transition: transform .1s }
    .opt:active:not(:disabled) { transform: scale(.98) } .opt.sel { border-color: #1565c0; background: #e8f0fe } .opt.best { border-color: #2e7d32; background: #e8f5e9 }
    .lvl { flex: none; background: #263238; color: #fff; border-radius: 10px; padding: 2px 8px; font-size: 11px }
    .hud { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 6px }
    .scene { text-align: center; background: linear-gradient(#fff4e5, #ffe0b2); border-radius: 16px; padding: 12px; margin: 12px 0; transition: background .4s } .scene.safe { background: linear-gradient(#e8f5e9, #c8e6c9) }
    .scene p { margin: 4px 0 8px; font-size: 14px } .emoji { font-size: 64px; line-height: 1.1 }
    .shake { animation: shake .6s infinite } .pop { animation: pop .4s }
    @keyframes shake { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(4deg) } }
    @keyframes pop { 0% { transform: scale(.5) } 70% { transform: scale(1.25) } 100% { transform: scale(1) } }
    .risk { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600 } .rbar { flex: 1; height: 12px; background: #fff; border-radius: 6px; overflow: hidden }
    .rfill { height: 100%; background: #d32f2f; transition: width .8s ease, background .8s } .rfill.mid { background: #f9a825 } .rfill.low { background: #2e7d32 }
    .stars { font-size: 28px; margin: 0 }
    .hunt-title { font-size: 17px; margin: 10px 0 0 }
    .debrief { list-style: none; padding: 0; margin: 0 0 8px } .debrief li { padding: 10px 12px; border-radius: 10px; background: #f1f8e9; margin-bottom: 6px }
    .debrief li.miss { background: #fff3e0 } .debrief small { display: block; color: #666; font-size: 12px } .debrief span { display: block; font-size: 14px; margin-top: 2px }
    .fb { margin: 12px 0; padding: 12px; border-radius: 8px; background: #fdecea } .fb.ok { background: #e8f5e9 }
    .next { background: #1565c0; color: #fff; border: 0; border-radius: 8px }
    .cert { border: 3px double #1565c0; padding: 24px; text-align: center; margin-bottom: 12px } .eyebrow { text-transform: uppercase; letter-spacing: 2px; color: #1565c0 }
    .code { font-family: monospace; font-size: 18px; margin: 4px } .cert .sub { word-break: break-all }
    @media print { .noprint { display: none } }
  `,
})
export class Worker {
  private http = inject(HttpClient);
  private token = inject(ActivatedRoute).snapshot.paramMap.get('token')!;
  phase = signal<'loading' | 'error' | 'intro' | 'play' | 'done'>('loading');
  info = signal<{ title: string; topic: string; durationMinutes: number; organization: string } | null>(null);
  scenarios = signal<Scenario[]>([]);
  idx = signal(0);
  attemptId = '';
  cedula = ''; fullName = ''; consent = false;
  busy = signal(false); error = signal('');
  score = signal(0); risk = signal(100);
  picked = signal(''); fb = signal<Feedback | null>(null);
  result = signal<Result | null>(null); qr = signal('');
  private shownAt = 0;
  hunt = signal<HuntResult | null>(null);
  private huntCmp = viewChild(HazardHunt);
  current = computed(() => this.scenarios()[this.idx()]);
  isLast = computed(() => this.idx() >= this.scenarios().length - 1);
  verifyUrl = computed(() => `${location.origin}/v/${this.result()?.certificateCode ?? ''}`);

  constructor() {
    this.http.get<any>(`${API_URL}/public/trainings/${this.token}`).subscribe({
      next: (i) => { this.info.set(i); this.phase.set('intro'); },
      error: () => { this.error.set('Este enlace no es válido.'); this.phase.set('error'); },
    });
  }

  private msg(e: any) { return [e.error?.message].flat().join(' ') || 'Ocurrió un error, intenta de nuevo'; }

  start() {
    this.busy.set(true); this.error.set('');
    this.http.post<{ attemptId: string; scenarios: Scenario[] }>(`${API_URL}/public/trainings/${this.token}/start`,
      { cedula: this.cedula.trim(), fullName: this.fullName, consent: this.consent }).subscribe({
      next: (r) => { this.attemptId = r.attemptId; this.scenarios.set(r.scenarios); this.idx.set(0); this.score.set(0); this.show(); this.phase.set('play'); this.busy.set(false); },
      error: (e) => { this.error.set(this.msg(e)); this.busy.set(false); },
    });
  }

  private show() { this.picked.set(''); this.fb.set(null); this.hunt.set(null); this.risk.set(100); this.shownAt = Date.now(); }
  level(id: string) { return this.fb()?.ladder?.find((l) => l.id === id)?.level ?? ''; }
  levelPts(id: string) { return this.fb()?.ladder?.find((l) => l.id === id)?.points ?? 0; }
  stars(p: number) { return p >= 90 ? '⭐⭐⭐' : p >= 80 ? '⭐⭐' : '⭐'; }

  choose(s: Scenario, o: Option) {
    this.picked.set(o.id); this.busy.set(true); this.error.set('');
    this.http.post<Feedback>(`${API_URL}/public/attempts/${this.attemptId}/answer`,
      { scenarioId: s.id, optionId: o.id, elapsedMs: Date.now() - this.shownAt }).subscribe({
      next: (f) => { this.fb.set(f); this.score.update((n) => n + f.points); if (f.ladder) this.risk.set(100 - f.points * 9); this.busy.set(false); },
      error: (e) => { this.error.set(this.msg(e)); this.picked.set(''); this.busy.set(false); },
    });
  }

  asHunt(s: Scenario) { return s as unknown as HuntData; }

  huntDone(s: Scenario, ev: { taps: Tap[]; durationMs: number }) {
    this.busy.set(true); this.error.set('');
    this.http.post<HuntResult>(`${API_URL}/public/attempts/${this.attemptId}/hunt`, { scenarioId: s.id, ...ev }).subscribe({
      next: (r) => {
        this.hunt.set(r);
        this.score.update((n) => n + r.points);
        this.huntCmp()?.reveal(r.hazards.filter((z) => !z.found).map((z) => z.id));
        this.busy.set(false);
      },
      error: (e) => { this.error.set(this.msg(e)); this.busy.set(false); },
    });
  }

  next() {
    if (!this.isLast()) { this.idx.update((i) => i + 1); this.show(); return; }
    this.busy.set(true);
    this.http.post<Result>(`${API_URL}/public/attempts/${this.attemptId}/finish`, {}).subscribe({
      next: async (r) => {
        this.result.set(r);
        if (r.certificateCode) this.qr.set(await QRCode.toDataURL(this.verifyUrl(), { margin: 1, width: 280 }));
        this.phase.set('done'); this.busy.set(false);
      },
      error: (e) => { this.error.set(this.msg(e)); this.busy.set(false); },
    });
  }

  retry() { this.result.set(null); this.error.set(''); this.phase.set('intro'); }
  print() { window.print(); }
  fmt(d: string) { return new Date(d).toLocaleString('es-EC', { dateStyle: 'long', timeStyle: 'short' }); }
}
