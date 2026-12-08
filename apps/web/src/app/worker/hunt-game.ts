import type * as PhaserNS from 'phaser';

type PhaserLib = typeof PhaserNS;

export interface Hotspot { id: string; x: number; y: number; r: number; label: string; why?: string; type?: 'condicion' | 'acto' }
export interface HuntData {
  id: string; kind: 'hazard_hunt'; title: string; prompt: string;
  scene: string; width: number; height: number;
  timeLimitSec: number; freeFalseAlarms: number; hitMargin: number;
  hotspots: Hotspot[];
}

/** Colores del tema (mismos que styles.css). En el lienzo no se usan otros. */
const C = { primary: 0x1f3a5f, secondary: 0x5c7690, tertiary: 0xc08a2e, white: 0xffffff };

export interface HuntCallbacks {
  ready(): void;
  tap(x: number, y: number): void;
  found(h: Hotspot): void;
  miss(): void;
}

export interface HuntHandle {
  setActive(on: boolean): void;
  zoomBy(f: number): void;
  reveal(ids: string[]): void;
  /** Marca la zona aproximada de un peligro aún no encontrado. Devuelve su id o null si no quedan. */
  hint(): string | null;
  destroy(): void;
}

/** Arma el juego "Cazador de peligros" dentro de `parent`. Phaser se pasa ya cargado (import dinámico). */
export function createHuntGame(P: PhaserLib, parent: HTMLElement, d: HuntData, cb: HuntCallbacks): HuntHandle {
  // Lienzo a resolución real de la pantalla (nítido en celulares), con tope 2× por rendimiento.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = () => ({ w: Math.max(1, parent.clientWidth) * dpr, h: Math.max(1, parent.clientHeight) * dpr });
  const TEX_SCALE = 1.5; // el SVG se rasteriza a 1.5× para que el zoom no se vea borroso
  const TAP_SLOP = 12 * dpr; // movimiento máximo (px de pantalla) para considerar un toque y no un arrastre

  class HuntScene extends P.Scene {
    active = false;
    private cam!: PhaserNS.Cameras.Scene2D.Camera;
    private minZoom = 1;
    private maxZoom = 3;
    private start = { x: 0, y: 0 };
    private last = { x: 0, y: 0 };
    private moved = false;
    private pinch: { dist: number; zoom: number } | null = null;
    private foundIds = new Set<string>();

    constructor() { super('hunt'); }

    preload() {
      this.load.svg('scene', `/scenes/${d.scene}.svg`, { width: d.width * TEX_SCALE, height: d.height * TEX_SCALE });
    }

    create() {
      this.add.image(0, 0, 'scene').setOrigin(0).setDisplaySize(d.width, d.height);
      this.cam = this.cameras.main;
      this.cam.setBounds(0, 0, d.width, d.height);
      this.fit(true);

      this.input.addPointer(1); // segundo dedo para pellizcar
      this.input.on('pointerdown', (p: PhaserNS.Input.Pointer) => this.onDown(p));
      this.input.on('pointermove', (p: PhaserNS.Input.Pointer) => this.onMove(p));
      this.input.on('pointerup', (p: PhaserNS.Input.Pointer) => this.onUp(p));
      this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => this.zoomBy(dy > 0 ? 1 / 1.15 : 1.15));
      cb.ready();
    }

    /** Zoom mínimo = la escena siempre cubre la vista; máximo = 3× eso. */
    fit(reset = false) {
      this.cam.setSize(this.scale.width, this.scale.height);
      this.minZoom = Math.max(this.cam.width / d.width, this.cam.height / d.height);
      this.maxZoom = Math.max(this.minZoom * 3, 1.5);
      if (reset || this.cam.zoom < this.minZoom) {
        this.cam.setZoom(this.minZoom);
        this.cam.centerOn(d.width / 2, d.height / 2);
      }
    }

    zoomBy(f: number) { this.setZoom(this.cam.zoom * f); }

    private setZoom(z: number) { this.cam.setZoom(P.Math.Clamp(z, this.minZoom, this.maxZoom)); }

    private touches() {
      const p1 = this.input.pointer1, p2 = this.input.pointer2;
      return p1?.isDown && p2?.isDown ? [p1, p2] : null;
    }

    private onDown(p: PhaserNS.Input.Pointer) {
      const two = this.touches();
      if (two) {
        this.pinch = { dist: P.Math.Distance.Between(two[0].x, two[0].y, two[1].x, two[1].y), zoom: this.cam.zoom };
        this.moved = true;
        return;
      }
      this.start = { x: p.x, y: p.y };
      this.last = { x: p.x, y: p.y };
      this.moved = false;
    }

    private onMove(p: PhaserNS.Input.Pointer) {
      const two = this.touches();
      if (two && this.pinch) {
        const dist = P.Math.Distance.Between(two[0].x, two[0].y, two[1].x, two[1].y);
        this.setZoom(this.pinch.zoom * (dist / this.pinch.dist));
        return;
      }
      if (!p.isDown || this.pinch) return;
      this.cam.scrollX -= (p.x - this.last.x) / this.cam.zoom;
      this.cam.scrollY -= (p.y - this.last.y) / this.cam.zoom;
      this.last = { x: p.x, y: p.y };
      if (P.Math.Distance.Between(p.x, p.y, this.start.x, this.start.y) > TAP_SLOP) this.moved = true;
    }

    private onUp(p: PhaserNS.Input.Pointer) {
      const stillDown = this.input.pointer1?.isDown || this.input.pointer2?.isDown;
      if (!this.moved && !this.pinch && !stillDown && this.active) {
        const w = this.cam.getWorldPoint(p.x, p.y);
        this.tap(w.x, w.y);
      }
      if (!stillDown) this.pinch = null;
    }

    private tap(x: number, y: number) {
      cb.tap(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
      // Misma regla que el servidor: dentro de r + hitMargin.
      const h = d.hotspots.find((z) => Math.hypot(z.x - x, z.y - y) <= z.r + d.hitMargin);
      if (!h) { this.markMiss(x, y); cb.miss(); return; }
      if (this.foundIds.has(h.id)) return;
      this.foundIds.add(h.id);
      this.markFound(h);
      cb.found(h);
    }

    private markFound(h: Hotspot) {
      const g = this.add.graphics({ x: h.x, y: h.y });
      g.fillStyle(C.primary, 0.16).fillCircle(0, 0, h.r);
      g.lineStyle(7, C.primary, 1).strokeCircle(0, 0, h.r);
      const bx = h.r * 0.72, by = -h.r * 0.72;
      g.fillStyle(C.primary, 1).fillCircle(bx, by, 20);
      g.lineStyle(6, C.white, 1).beginPath();
      g.moveTo(bx - 9, by).lineTo(bx - 2, by + 8).lineTo(bx + 10, by - 8).strokePath();
      g.setScale(1.5).setAlpha(0);
      this.tweens.add({ targets: g, scale: 1, alpha: 1, duration: 280, ease: 'Back.Out' });
      this.hintMarks.get(h.id)?.destroy();
      this.hintMarks.delete(h.id);
    }

    private hintMarks = new Map<string, PhaserNS.GameObjects.Graphics>();

    hint(): string | null {
      const left = d.hotspots.filter((z) => !this.foundIds.has(z.id) && !this.hintMarks.has(z.id));
      if (!left.length) return null;
      const h = left[0];
      // Zona aproximada: un círculo más grande, desplazado, para que el trabajador igual tenga que buscar.
      const a = Math.random() * Math.PI * 2, off = h.r * 0.6, R = h.r * 2.2;
      const cx = h.x + Math.cos(a) * off, cy = h.y + Math.sin(a) * off;
      const g = this.add.graphics({ x: cx, y: cy });
      g.fillStyle(C.tertiary, 0.12).fillCircle(0, 0, R);
      g.lineStyle(6, C.tertiary, 0.9).strokeCircle(0, 0, R);
      this.tweens.add({ targets: g, scale: 1.08, alpha: 0.55, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.hintMarks.set(h.id, g);
      this.cam.pan(cx, cy, 450, P.Math.Easing.Sine.InOut);
      return h.id;
    }

    private markMiss(x: number, y: number) {
      const g = this.add.graphics({ x, y });
      g.lineStyle(8, C.white, 0.9).beginPath();
      g.moveTo(-16, -16).lineTo(16, 16).moveTo(16, -16).lineTo(-16, 16).strokePath();
      g.lineStyle(5, C.secondary, 1).beginPath();
      g.moveTo(-16, -16).lineTo(16, 16).moveTo(16, -16).lineTo(-16, 16).strokePath();
      this.tweens.add({ targets: g, alpha: 0, scale: 1.4, duration: 700, onComplete: () => g.destroy() });
      this.cam.shake(140, 0.004);
    }

    reveal(ids: string[]) {
      // Alejar hasta ver la escena completa (aunque queden bandas) para que se vean todos los no encontrados.
      const contain = Math.min(this.cam.width / d.width, this.cam.height / d.height);
      this.minZoom = contain;
      this.cam.removeBounds();
      this.cam.zoomTo(contain, 500);
      this.cam.pan(d.width / 2, d.height / 2, 500);
      for (const h of d.hotspots.filter((z) => ids.includes(z.id))) {
        const g = this.add.graphics({ x: h.x, y: h.y });
        g.fillStyle(C.tertiary, 0.2).fillCircle(0, 0, h.r);
        g.lineStyle(7, C.tertiary, 1).strokeCircle(0, 0, h.r);
        this.tweens.add({ targets: g, alpha: 0.35, duration: 600, yoyo: true, repeat: -1 });
      }
    }
  }

  const { w, h } = size();
  const game = new P.Game({
    type: P.AUTO,
    parent,
    width: w,
    height: h,
    backgroundColor: '#1c2430',
    scale: { mode: P.Scale.NONE, zoom: 1 / dpr },
    scene: HuntScene,
    banner: false,
  });

  const scene = () => game.scene.getScene('hunt') as InstanceType<typeof HuntScene> | null;
  const ro = new ResizeObserver(() => {
    const s = size();
    game.scale.resize(s.w, s.h);
    scene()?.fit();
  });
  ro.observe(parent);

  return {
    setActive: (on) => { const s = scene(); if (s) s.active = on; },
    zoomBy: (f) => scene()?.zoomBy(f),
    reveal: (ids) => scene()?.reveal(ids),
    hint: () => scene()?.hint() ?? null,
    destroy: () => { ro.disconnect(); game.destroy(true); },
  };
}
