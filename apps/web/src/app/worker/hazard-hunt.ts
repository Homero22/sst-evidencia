import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { Icon } from '../shared/icon';
import { Hotspot, HuntData, HuntHandle, createHuntGame } from './hunt-game';

export interface Tap { x: number; y: number; t: number }
export interface HuntDone { taps: Tap[]; durationMs: number; hints: number; found: number }

/**
 * "Cazador de peligros": escena de Phaser + marcador, reloj y mensajes en HTML.
 * mode = 'practice': sin reloj, con pistas y explicación de cada peligro al encontrarlo. No cuenta para la nota.
 * mode = 'eval': con reloj y falsas alarmas; la nota la calcula el servidor con los toques crudos.
 */
@Component({
  selector: 'app-hazard-hunt',
  imports: [Icon],
  template: `
    <div class="hud">
      <span class="stat" title="Peligros encontrados"><app-icon name="target" [size]="18" /> {{ found() }} / {{ total() }}</span>
      @if (practice()) {
        <span class="stat" title="Pistas disponibles"><app-icon name="hint" [size]="18" /> {{ hintsLeft() }}</span>
      } @else {
        <span class="stat" [class.attn]="misses() > data().freeFalseAlarms" title="Falsas alarmas">
          <app-icon name="wrong" [size]="18" /> {{ misses() }}</span>
        <span class="stat" [class.attn]="left() <= 15" title="Tiempo restante"><app-icon name="timer" [size]="18" /> {{ clock() }}</span>
      }
    </div>
    <div class="progress"><div [style.width.%]="(found() / total()) * 100"></div></div>

    <div class="stage" #stage>
      @if (loading()) {
        <div class="cover">Cargando escena…</div>
      } @else if (!started()) {
        <div class="cover intro">
          <p class="eyebrow">{{ practice() ? 'Misión de práctica' : 'Evaluación' }}</p>
          <p class="big">Encuentra {{ total() }} peligros</p>
          <p class="meta">
            @if (practice()) { Sin tiempo y con {{ maxHints() }} pistas. No cuenta para tu nota. }
            @else { Tienes {{ data().timeLimitSec / 60 }} minutos. Esta vez sí cuenta. }
          </p>
          <ul class="gestures">
            <li><app-icon name="move" [size]="22" /> Arrastra para moverte</li>
            <li><app-icon name="zoomIn" [size]="22" /> Pellizca o usa + para acercar</li>
            <li><app-icon name="pointer" [size]="22" /> Toca el peligro</li>
          </ul>
          @if (!practice()) {
            <p class="small">Tocar donde no hay peligro es una falsa alarma. Las primeras {{ data().freeFalseAlarms }} no restan.</p>
          }
          <button class="btn-go" (click)="begin()"><app-icon name="play" [size]="18" /> Comenzar</button>
        </div>
      }
      @if (toast(); as t) {
        <div class="toast" [class.neutral]="t.bad"><app-icon [name]="t.bad ? 'wrong' : 'check'" [size]="18" /> {{ t.text }}</div>
      }
      @if (!loading()) {
        <div class="tools">
          @if (practice() && started() && !ended()) {
            <button class="tool hint" [disabled]="hintsLeft() === 0" (click)="useHint()" aria-label="Pedir una pista">
              <app-icon name="hint" [size]="22" /></button>
          }
          <button class="tool" (click)="handle?.zoomBy(1.4)" aria-label="Acercar"><app-icon name="zoomIn" [size]="22" /></button>
          <button class="tool" (click)="handle?.zoomBy(1 / 1.4)" aria-label="Alejar"><app-icon name="zoomOut" [size]="22" /></button>
        </div>
      }
    </div>

    @if (practice() && learned(); as h) {
      <div class="learn">
        <p class="kind">{{ h.type === 'acto' ? 'Acto inseguro' : 'Condición insegura' }}</p>
        <b>{{ h.label }}</b>
        <span>{{ h.why }}</span>
      </div>
    }
    @if (practice() && hintMsg()) { <p class="hint-msg"><app-icon name="info" [size]="16" /> {{ hintMsg() }}</p> }

    @if (started() && !ended()) {
      <button class="end" [disabled]="!practice() && left() > data().timeLimitSec - 3" (click)="finish()">
        {{ practice() ? 'Terminar práctica' : 'Terminar búsqueda' }}
      </button>
    }
  `,
  styles: `
    :host { display: block }
    .hud { display: flex; gap: 8px; margin: 8px 0 6px }
    .stat { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 38px; border-radius: 10px;
            background: var(--surface); border: 1px solid var(--border); font-weight: 600; font-size: 16px; color: var(--primary) }
    .stat.attn { color: color-mix(in srgb, var(--tertiary) 75%, black); border-color: var(--tertiary); background: var(--tertiary-soft) }
    .progress { height: 6px; border-radius: 3px; background: var(--border); margin-bottom: 8px; overflow: hidden }
    .progress div { height: 100%; background: var(--primary); transition: width .3s }
    .stage { position: relative; height: 60vh; min-height: 340px; border-radius: 14px; overflow: hidden; background: #1c2430; touch-action: none; user-select: none }
    .cover { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center;
             text-align: center; color: #fff; background: color-mix(in srgb, var(--primary) 88%, transparent); padding: 20px; line-height: 1.45 }
    .eyebrow { margin: 0; text-transform: uppercase; letter-spacing: .12em; font-size: 12px; color: color-mix(in srgb, var(--tertiary) 55%, white) }
    .big { font-size: 24px; font-weight: 700; margin: 4px 0 } .meta { margin: 0 0 12px; opacity: .9 }
    .gestures { list-style: none; padding: 0; margin: 0 0 10px; text-align: left }
    .gestures li { display: flex; align-items: center; gap: 10px; padding: 4px 0 }
    .small { font-size: 13px; opacity: .8; max-width: 320px; margin: 0 }
    .btn-go { display: inline-flex; align-items: center; gap: 8px; margin-top: 16px; padding: 0 32px; height: 50px; font: inherit; font-size: 17px;
              font-weight: 600; border: 0; border-radius: 12px; background: var(--tertiary); color: #fff; cursor: pointer }
    .toast { position: absolute; left: 12px; right: 12px; top: 12px; z-index: 3; display: flex; align-items: center; gap: 8px; padding: 10px 12px;
             border-radius: 10px; background: var(--primary); color: #fff; font-weight: 600; box-shadow: 0 2px 10px rgba(0,0,0,.3) }
    .toast.neutral { background: var(--secondary); left: auto }
    .tools { position: absolute; right: 10px; bottom: 10px; z-index: 1; display: flex; flex-direction: column; gap: 8px }
    .tool { width: 48px; height: 48px; border-radius: 50%; border: 0; display: grid; place-items: center; background: rgba(255,255,255,.94);
            color: var(--primary); cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,.25) }
    .tool.hint { background: var(--tertiary); color: #fff } .tool:disabled { opacity: .45 }
    .learn { margin-top: 10px; padding: 12px 14px; border-radius: 12px; background: var(--primary-soft); border-left: 4px solid var(--primary) }
    .learn .kind { margin: 0; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--secondary) }
    .learn b { display: block; margin: 2px 0 } .learn span { font-size: 14px }
    .hint-msg { display: flex; align-items: center; gap: 6px; margin: 8px 0 0; font-size: 13px; color: color-mix(in srgb, var(--tertiary) 70%, black) }
    .end { width: 100%; margin-top: 10px; height: 48px; font: inherit; font-size: 15px; font-weight: 600; border-radius: 12px;
           border: 1px solid var(--border-strong); background: var(--surface); color: var(--primary); cursor: pointer }
    .end:disabled { opacity: .5 }
  `,
})
export class HazardHunt implements AfterViewInit, OnDestroy {
  data = input.required<HuntData>();
  mode = input<'practice' | 'eval'>('eval');
  maxHints = input(3);
  done = output<HuntDone>();

  private stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');
  private zone = inject(NgZone);
  handle: HuntHandle | null = null;

  practice = computed(() => this.mode() === 'practice');
  total = computed(() => this.data().hotspots.length);
  loading = signal(true);
  started = signal(false);
  ended = signal(false);
  found = signal(0);
  misses = signal(0);
  left = signal(0);
  hints = signal(0);
  hintsLeft = computed(() => this.maxHints() - this.hints());
  hintMsg = signal('');
  learned = signal<Hotspot | null>(null);
  clock = computed(() => { const s = this.left(); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; });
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
          this.hintMsg.set('');
          if (this.practice()) this.learned.set(h);
          this.say(h.label, false, 2200);
          navigator.vibrate?.(40);
          if (this.found() === this.total()) setTimeout(() => this.finish(), this.practice() ? 1600 : 900);
        },
        miss: () => {
          this.misses.update((n) => n + 1);
          this.say(this.practice() ? 'Ahí no hay peligro' : 'Falsa alarma', true, 900);
          navigator.vibrate?.([60, 40, 60]);
        },
      });
    });
  }

  begin() {
    this.started.set(true);
    this.t0 = Date.now();
    this.handle?.setActive(true);
    if (this.practice()) return; // la práctica no tiene reloj
    this.timer = setInterval(() => {
      const left = this.data().timeLimitSec - Math.floor((Date.now() - this.t0) / 1000);
      this.left.set(Math.max(0, left));
      if (left <= 0) this.finish();
    }, 250);
  }

  useHint() {
    if (this.hintsLeft() <= 0) return;
    if (this.handle?.hint()) {
      this.hints.update((n) => n + 1);
      this.hintMsg.set('El peligro está dentro del círculo marcado. Acércate y búscalo.');
    }
  }

  finish() {
    if (this.ended()) return;
    this.ended.set(true);
    this.handle?.setActive(false);
    clearInterval(this.timer);
    const elapsed = Date.now() - this.t0;
    const durationMs = this.practice() ? elapsed : Math.min(elapsed, this.data().timeLimitSec * 1000);
    this.done.emit({ taps: this.taps, durationMs, hints: this.hints(), found: this.found() });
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
