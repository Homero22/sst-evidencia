import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as QRCode from 'qrcode';
import { API_URL } from '../core/api';
import { Icon, IconName } from '../shared/icon';
import { HazardHunt, HuntDone } from './hazard-hunt';
import { Hotspot, HuntData } from './hunt-game';
import { Plant, PlantMap } from './plant-map';

interface Option { id: string; label: string }
interface Scenario { id: string; kind: 'game' | 'question' | 'hazard_hunt'; title: string; hazard?: string; prompt: string; options?: Option[] }
interface Practice { prompt: string; scene: string; width: number; height: number; hitMargin: number; maxHints: number; hotspots: Hotspot[] }
interface HuntResult {
  found: number; total: number; falseAlarms: number; freeFalseAlarms: number; penalty: number; points: number; maxPoints: number;
  hazards: { id: string; label: string; type: 'condicion' | 'acto'; why: string; found: boolean }[];
}
interface Feedback { points: number; maxPoints: number; correct: boolean; feedback: string; best: { label: string } | null; ladder: { id: string; level: string; points: number }[] | null }
interface Badge { id: string; label: string; description: string }
interface Result {
  passed: boolean; score: number; maxScore: number; percent: number; threshold: number; completedAt: string; certificateCode: string | null;
  stars: number; badges: Badge[]; available: Badge[]; practice: { found: number; total: number; hints: number } | null;
}
type Phase = 'loading' | 'error' | 'intro' | 'briefing' | 'practice' | 'play' | 'done';

const STEPS = [
  { id: 'intro', label: 'Datos' }, { id: 'practice', label: 'Práctica' }, { id: 'play', label: 'Evaluación' }, { id: 'done', label: 'Logros' },
];

@Component({
  selector: 'app-worker',
  imports: [FormsModule, HazardHunt, Icon, PlantMap],
  templateUrl: './worker.html',
  styleUrl: './worker.css',
})
export class Worker {
  private http = inject(HttpClient);
  private token = inject(ActivatedRoute).snapshot.paramMap.get('token')!;
  phase = signal<Phase>('loading');
  info = signal<{ title: string; topic: string; durationMinutes: number; organization: string; hasPractice?: boolean } | null>(null);
  scenarios = signal<Scenario[]>([]);
  practice = signal<Practice | null>(null);
  practiceResult = signal<HuntDone | null>(null);
  idx = signal(0);
  attemptId = '';
  cedula = ''; fullName = ''; consent = false;
  busy = signal(false); error = signal('');
  score = signal(0); risk = signal(100);
  picked = signal(''); fb = signal<Feedback | null>(null);
  result = signal<Result | null>(null); qr = signal('');
  hunt = signal<HuntResult | null>(null);
  plant = signal<Plant | null>(null);
  justFixed = computed(() => this.plant()?.zones.find((z) => z.justFixed) ?? null);
  private shownAt = 0;
  private huntCmp = viewChild(HazardHunt);

  steps = computed(() => (this.practice() || this.info()?.hasPractice ? STEPS : STEPS.filter((s) => s.id !== 'practice')));
  stepIdx = computed(() => {
    const p = this.phase();
    const id = p === 'briefing' ? 'practice' : p;
    return this.steps().findIndex((s) => s.id === id);
  });
  current = computed(() => this.scenarios()[this.idx()]);
  isLast = computed(() => this.idx() >= this.scenarios().length - 1);
  maxScore = computed(() => this.scenarios().length * 10);
  verifyUrl = computed(() => `${location.origin}/v/${this.result()?.certificateCode ?? ''}`);
  practiceData = computed<HuntData | null>(() => {
    const p = this.practice();
    return p && { ...p, id: 'practica', kind: 'hazard_hunt', title: 'Práctica', timeLimitSec: 0, freeFalseAlarms: 0 };
  });
  /** Insignias posibles: las ganadas primero, luego las bloqueadas. */
  badgeBoard = computed(() => {
    const r = this.result();
    if (!r) return [];
    const won = new Set(r.badges.map((b) => b.id));
    return [...r.available].sort((a, b) => Number(won.has(b.id)) - Number(won.has(a.id))).map((b) => ({ ...b, won: won.has(b.id) }));
  });

  constructor() {
    this.http.get<any>(`${API_URL}/public/trainings/${this.token}`).subscribe({
      next: (i) => { this.info.set(i); this.phase.set('intro'); },
      error: () => { this.error.set('Este enlace no es válido o la capacitación ya no está activa.'); this.phase.set('error'); },
    });
  }

  private msg(e: any) { return [e.error?.message].flat().join(' ') || 'Ocurrió un error, intenta de nuevo'; }

  start() {
    this.busy.set(true); this.error.set('');
    this.http.post<{ attemptId: string; practice: Practice | null; scenarios: Scenario[] }>(`${API_URL}/public/trainings/${this.token}/start`,
      { cedula: this.cedula.trim(), fullName: this.fullName, consent: this.consent }).subscribe({
      next: (r) => {
        this.attemptId = r.attemptId; this.scenarios.set(r.scenarios); this.practice.set(r.practice);
        this.practiceResult.set(null); this.idx.set(0); this.score.set(0);
        this.busy.set(false);
        if (r.practice) this.phase.set('briefing'); else this.toPlay();
      },
      error: (e) => { this.error.set(this.msg(e)); this.busy.set(false); },
    });
  }

  // ---------- práctica ----------
  startPractice() { this.phase.set('practice'); }

  practiceDone(ev: HuntDone) {
    this.practiceResult.set(ev);
    this.http.post(`${API_URL}/public/attempts/${this.attemptId}/practice`,
      { found: ev.found, hints: ev.hints, durationMs: ev.durationMs }).subscribe({ error: () => { /* la práctica no bloquea */ } });
  }

  toPlay() { this.show(); this.phase.set('play'); }

  // ---------- evaluación ----------
  private show() { this.picked.set(''); this.fb.set(null); this.hunt.set(null); this.risk.set(100); this.shownAt = Date.now(); }
  level(id: string) { return this.fb()?.ladder?.find((l) => l.id === id)?.level ?? ''; }
  levelPts(id: string) { return this.fb()?.ladder?.find((l) => l.id === id)?.points ?? 0; }

  choose(s: Scenario, o: Option) {
    this.picked.set(o.id); this.busy.set(true); this.error.set('');
    this.http.post<Feedback>(`${API_URL}/public/attempts/${this.attemptId}/answer`,
      { scenarioId: s.id, optionId: o.id, elapsedMs: Date.now() - this.shownAt }).subscribe({
      next: (f) => { this.fb.set(f); this.score.update((n) => n + f.points); if (f.ladder) this.risk.set(100 - f.points * 9); this.busy.set(false); },
      error: (e) => { this.error.set(this.msg(e)); this.picked.set(''); this.busy.set(false); },
    });
  }

  asHunt(s: Scenario) { return s as unknown as HuntData; }

  /** Último envío de búsqueda, para reintentarlo si falla la red (los toques ya no se pueden repetir). */
  pendingHunt: { s: Scenario; ev: HuntDone } | null = null;

  huntDone(s: Scenario, ev: HuntDone) {
    this.pendingHunt = { s, ev };
    this.busy.set(true); this.error.set('');
    this.http.post<HuntResult>(`${API_URL}/public/attempts/${this.attemptId}/hunt`,
      { scenarioId: s.id, taps: ev.taps, durationMs: ev.durationMs }).subscribe({
      next: (r) => {
        this.hunt.set(r);
        this.pendingHunt = null;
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
        this.plant.set(null);
        this.http.get<Plant>(`${API_URL}/public/attempts/${this.attemptId}/plant`).subscribe({ next: (p) => this.plant.set(p), error: () => {} });
        if (r.certificateCode) this.qr.set(await QRCode.toDataURL(this.verifyUrl(), { margin: 1, width: 280, color: { dark: '#1f3a5f' } }));
        this.phase.set('done'); this.busy.set(false);
        window.scrollTo({ top: 0 });
      },
      error: (e) => { this.error.set(this.msg(e)); this.busy.set(false); },
    });
  }

  // ---------- resultado ----------
  starRow(n: number) { return [0, 1, 2].map((i) => i < n); }
  badgeIcon(id: string) { return id as IconName; }
  retry() { this.result.set(null); this.error.set(''); this.phase.set('intro'); window.scrollTo({ top: 0 }); }
  print() { window.print(); }
  fmt(d: string) { return new Date(d).toLocaleString('es-EC', { dateStyle: 'long', timeStyle: 'short' }); }
}
