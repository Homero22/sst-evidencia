import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, input, output, signal, viewChild } from '@angular/core';
import { HuntData, HuntHandle, createHuntGame } from './hunt-game';

export interface Tap { x: number; y: number; t: number }

/** "Cazador de peligros": escena de Phaser + marcador, reloj y mensajes en HTML. */
@Component({
  selector: 'app-hazard-hunt',
  template: `
    <div class="hud">
      <span>🔍 {{ found() }} / {{ data().hotspots.length }}</span>
      <span [class.warn]="misses() > data().freeFalseAlarms">❌ {{ misses() }}</span>
      <span [class.low]="left() <= 15">⏱ {{ left() }} s</span>
    </div>
    <div class="stage" #stage>
      @if (loading()) {
        <div class="cover">Cargando escena…</div>
      } @else if (!started()) {
        <div class="cover intro">
          <p class="big">🔍 Encuentra {{ data().hotspots.length }} peligros</p>
          <p>Tienes {{ data().timeLimitSec / 60 }} minutos.</p>
          <p>☝️ Arrastra para moverte<br>🤏 Pellizca para acercar<br>👆 Toca el peligro</p>
          <p class="small">Tocar donde no hay peligro es una falsa alarma ({{ data().freeFalseAlarms }} no restan).</p>
          <button (click)="begin()">¡Comenzar!</button>
        </div>
      }
      @if (toast(); as t) { <div class="toast" [class.bad]="t.bad">{{ t.text }}</div> }
      @if (!loading()) {
        <div class="zoom">
          <button (click)="handle?.zoomBy(1.4)" aria-label="Acercar">+</button>
          <button (click)="handle?.zoomBy(1 / 1.4)" aria-label="Alejar">−</button>
        </div>
      }
    </div>
    @if (started() && !ended()) {
      <button class="end" [disabled]="left() > data().timeLimitSec - 3" (click)="finish()">Terminar búsqueda</button>
    }
  `,
  styles: `
    :host { display: block }
    .hud { display: flex; justify-content: space-between; font-weight: 700; font-size: 18px; margin: 8px 2px }
    .low { color: #d32f2f } .warn { color: #e65100 }
    .stage { position: relative; height: 62vh; min-height: 340px; border-radius: 14px; overflow: hidden; background: #263238; touch-action: none; user-select: none }
    .cover { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center;
             text-align: center; color: #fff; background: rgba(38, 50, 56, .82); padding: 16px; line-height: 1.5 }
    .intro .big { font-size: 22px; font-weight: 700; margin: 0 0 4px } .small { font-size: 13px; opacity: .85 }
    .intro button { margin-top: 10px; padding: 14px 32px; font-size: 18px; border: 0; border-radius: 10px; background: #43a047; color: #fff; cursor: pointer }
    .toast { position: absolute; left: 12px; right: 12px; top: 12px; z-index: 3; padding: 10px 12px; border-radius: 10px;
             background: #2e7d32; color: #fff; font-weight: 600; box-shadow: 0 2px 8px rgba(0,0,0,.3) }
    .toast.bad { background: #c62828; left: auto; right: 12px }
    .zoom { position: absolute; right: 10px; bottom: 10px; z-index: 1; display: flex; flex-direction: column; gap: 8px }
    .zoom button { width: 48px; height: 48px; border-radius: 50%; border: 0; font-size: 26px; background: rgba(255,255,255,.92); cursor: pointer }
    .end { width: 100%; margin-top: 10px; padding: 14px; font-size: 16px; border-radius: 10px; border: 2px solid #1565c0; background: #fff; color: #1565c0 }
  `,
})
export class HazardHunt implements AfterViewInit, OnDestroy {
  data = input.required<HuntData>();
  done = output<{ taps: Tap[]; durationMs: number }>();

  private stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');
  private zone = inject(NgZone);
  handle: HuntHandle | null = null;

  loading = signal(true);
  started = signal(false);
  ended = signal(false);
  found = signal(0);
  misses = signal(0);
  left = signal(0);
  toast = signal<{ text: string; bad: boolean } | null>(null);

  private taps: Tap[] = [];
  private t0 = 0;
  private timer?: ReturnType<typeof setInterval>;
  private toastTimer?: ReturnType<typeof setTimeout>;

  async ngAfterViewInit() {
    this.left.set(this.data().timeLimitSec);
    const mod = await import('phaser');
    const P = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
    this.zone.runOutsideAngular(() => {
      this.handle = createHuntGame(P, this.stage().nativeElement, this.data(), {
        ready: () => this.loading.set(false),
        tap: (x, y) => this.taps.push({ x, y, t: Date.now() - this.t0 }),
        found: (h) => {
          this.found.update((n) => n + 1);
          this.say(`✅ ${h.label}`, false, 2200);
          navigator.vibrate?.(40);
          if (this.found() === this.data().hotspots.length) setTimeout(() => this.finish(), 900);
        },
        miss: () => {
          this.misses.update((n) => n + 1);
          this.say('Falsa alarma', true, 900);
          navigator.vibrate?.([60, 40, 60]);
        },
      });
    });
  }

  begin() {
    this.started.set(true);
    this.t0 = Date.now();
    this.handle?.setActive(true);
    this.timer = setInterval(() => {
      const left = this.data().timeLimitSec - Math.floor((Date.now() - this.t0) / 1000);
      this.left.set(Math.max(0, left));
      if (left <= 0) this.finish();
    }, 250);
  }

  finish() {
    if (this.ended()) return;
    this.ended.set(true);
    this.handle?.setActive(false);
    clearInterval(this.timer);
    const durationMs = Math.min(Date.now() - this.t0, this.data().timeLimitSec * 1000);
    this.done.emit({ taps: this.taps, durationMs });
  }

  /** Muestra en la escena los peligros que no encontró. */
  reveal(ids: string[]) { this.handle?.reveal(ids); }

  private say(text: string, bad: boolean, ms: number) {
    this.toast.set({ text, bad });
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), ms);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    clearTimeout(this.toastTimer);
    this.handle?.destroy();
  }
}
