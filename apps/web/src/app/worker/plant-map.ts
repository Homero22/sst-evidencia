import { Component, computed, input } from '@angular/core';
import { Icon } from '../shared/icon';

export interface PlantZone {
  id: string; name: string; topic: string; state: 'fixed' | 'pending' | 'soon'; stars: number; justFixed: boolean;
  next: { title: string; token: string } | null;
}
export interface Plant { fixed: number; total: number; zones: PlantZone[] }

/** Plano de la planta visto desde arriba. Los ids coinciden con ZONES en apps/api/src/training/plant.ts. */
const ROOMS: Record<string, { x: number; y: number; w: number; h: number; hazards: [number, number][] }> = {
  taller: { x: 10, y: 10, w: 170, h: 115, hazards: [[40, 30], [120, 70]] },
  produccion: { x: 186, y: 10, w: 164, h: 115, hazards: [[30, 72], [128, 30]] },
  bodega: { x: 10, y: 131, w: 110, h: 129, hazards: [[78, 30], [30, 90]] },
  electrico: { x: 126, y: 131, w: 96, h: 129, hazards: [[66, 46]] },
  evacuacion: { x: 228, y: 131, w: 122, h: 129, hazards: [[20, 62], [92, 96]] },
};

/** "Mi planta segura": cada tema aprobado arregla una zona del lugar de trabajo. */
@Component({
  selector: 'app-plant-map',
  imports: [Icon],
  template: `
    <div class="head">
      <div><h2>Mi planta segura</h2><p class="muted">Cada tema que apruebas arregla una zona.</p></div>
      <span class="count"><b>{{ plant().fixed }}</b>/{{ plant().total }}</span>
    </div>
    <div class="meter"><div [style.width.%]="(plant().fixed / plant().total) * 100"></div></div>

    <svg viewBox="0 0 360 270" role="img" [attr.aria-label]="'Plano de la planta: ' + plant().fixed + ' de ' + plant().total + ' zonas seguras'">
      <rect x="2" y="2" width="356" height="266" rx="10" class="outer" />
      @for (z of rooms(); track z.id) {
        <g [attr.transform]="'translate(' + z.r.x + ',' + z.r.y + ')'" [class]="'room ' + z.state" [class.just]="z.justFixed">
          <rect class="floor" [attr.width]="z.r.w" [attr.height]="z.r.h" rx="6" />
          <!-- Mobiliario de cada zona (siempre en grises) -->
          @switch (z.id) {
            @case ('taller') {
              <rect class="f" x="14" y="14" width="80" height="18" rx="2" />
              <rect class="f" x="134" y="12" width="22" height="70" rx="2" />
              <circle class="f2" cx="70" cy="70" r="16" /><circle class="f" cx="70" cy="70" r="7" />
            }
            @case ('produccion') {
              <rect class="f" x="14" y="40" width="96" height="16" rx="8" />
              @for (i of [0, 1, 2, 3, 4]; track i) { <circle class="f2" [attr.cx]="24 + i * 19" cy="48" r="5" /> }
              <rect class="f" x="118" y="56" width="30" height="34" rx="3" /><rect class="f" x="40" y="72" width="34" height="26" rx="3" />
            }
            @case ('bodega') {
              @for (i of [0, 1, 2]; track i) {
                <rect class="f" x="12" [attr.y]="14 + i * 34" width="56" height="12" rx="2" />
                <rect class="f2" x="16" [attr.y]="4 + i * 34" width="14" height="10" /><rect class="f2" x="36" [attr.y]="4 + i * 34" width="14" height="10" />
              }
            }
            @case ('electrico') {
              <rect class="f" x="14" y="14" width="40" height="52" rx="3" />
              <path class="line" d="M22 26h24M22 36h24M22 46h24" />
              <path class="line" d="M54 40 C 70 40, 70 90, 40 100" />
            }
            @case ('evacuacion') {
              <path class="arrow" d="M14 30 H 80 V 90" />
              <path class="arrowhead" d="M72 84 L80 98 L88 84 Z" />
              <circle class="meet" cx="96" cy="104" r="12" /><text class="meet-t" x="96" y="108">P</text>
              <rect class="door" x="108" y="18" width="14" height="30" />
            }
          }
          @if (z.state === 'pending') {
            @for (h of z.r.hazards; track $index) {
              <g [attr.transform]="'translate(' + h[0] + ',' + h[1] + ')'" class="hz"><path d="M0 -9 L9 7 L-9 7 Z" /><rect x="-1" y="-4" width="2" height="6" /><rect x="-1" y="3.5" width="2" height="2" /></g>
            }
          }
          @if (z.state === 'soon') { <rect class="veil" [attr.width]="z.r.w" [attr.height]="z.r.h" rx="6" /> }
          <rect class="edge" [attr.width]="z.r.w" [attr.height]="z.r.h" rx="6" />
          <text class="label" x="8" [attr.y]="z.r.h - 8">{{ z.name }}</text>
          @if (z.state === 'fixed') {
            <g [attr.transform]="'translate(' + (z.r.w - 16) + ',16)'" class="ok"><circle r="10" /><path d="M-4.5 0 L-1 3.5 L5 -3.5" /></g>
          }
          @if (z.state === 'soon') {
            <g [attr.transform]="'translate(' + z.r.w / 2 + ',' + (z.r.h / 2 - 6) + ')'" class="lock">
              <path d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2" /><rect x="-8" y="-2" width="16" height="12" rx="2" />
            </g>
          }
        </g>
      }
    </svg>

    <ul class="legend">
      @for (z of plant().zones; track z.id) {
        <li [class]="z.state">
          <app-icon [name]="z.state === 'fixed' ? 'check' : z.state === 'pending' ? 'warning' : 'lock'" [size]="18" />
          <div>
            <b>{{ z.name }}</b>
            <small>{{ z.topic }} · {{ z.state === 'fixed' ? (z.justFixed ? 'Arreglada hoy' : 'Segura') : z.state === 'pending' ? 'Con peligros' : 'Próximamente' }}</small>
          </div>
          @if (z.state === 'fixed') {
            <span class="stars">@for (on of [0, 1, 2]; track on) { <app-icon name="star" [size]="13" [filled]="on < z.stars" [class.on]="on < z.stars" /> }</span>
          }
          @if (z.next) { <a class="go" [href]="'/c/' + z.next.token" [attr.aria-label]="'Ir a ' + z.next.title">Arreglar <app-icon name="arrowRight" [size]="14" /></a> }
        </li>
      }
    </ul>
  `,
  styles: `
    :host { display: block }
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px }
    .head h2 { font-size: 17px } .head p { margin: 2px 0 0; font-size: 13px }
    .count { font-size: 14px; color: var(--muted); white-space: nowrap } .count b { font-size: 24px; color: var(--primary) }
    .meter { height: 6px; border-radius: 3px; background: var(--border); margin: 10px 0 12px; overflow: hidden }
    .meter div { height: 100%; background: var(--primary); transition: width .6s }
    svg { display: block; width: 100%; height: auto }
    .outer { fill: var(--bg); stroke: var(--border-strong); stroke-width: 2 }
    .floor { fill: #fff }
    .f { fill: #c9ced6 } .f2 { fill: #aeb5bf } .line { fill: none; stroke: #aeb5bf; stroke-width: 3; stroke-linecap: round }
    .arrow { fill: none; stroke: #aeb5bf; stroke-width: 4; stroke-dasharray: 6 5 } .arrowhead { fill: #aeb5bf }
    .meet { fill: none; stroke: #aeb5bf; stroke-width: 3 } .meet-t { fill: #8b939e; font: 700 11px var(--font); text-anchor: middle }
    .door { fill: #c9ced6 }
    .edge { fill: none; stroke: var(--border-strong); stroke-width: 1.5 }
    .label { font: 600 11px var(--font); fill: var(--text) }
    .fixed .floor { fill: var(--primary-soft) } .fixed .edge { stroke: var(--primary); stroke-width: 2 }
    .fixed .arrow, .fixed .line { stroke: color-mix(in srgb, var(--primary) 45%, white) } .fixed .arrowhead { fill: color-mix(in srgb, var(--primary) 45%, white) }
    .pending .floor { fill: var(--tertiary-soft) } .pending .edge { stroke: var(--tertiary); stroke-width: 2 }
    .hz path { fill: var(--tertiary) } .hz rect { fill: #fff }
    .hz { animation: blink 1.4s ease-in-out infinite }
    .soon .edge { stroke-dasharray: 5 4 } .veil { fill: rgba(244, 245, 247, .78) } .soon .label { fill: var(--muted) }
    .lock path { fill: none; stroke: var(--muted); stroke-width: 2 } .lock rect { fill: var(--muted) }
    .ok circle { fill: var(--primary) } .ok path { fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round }
    .just .edge { stroke: var(--tertiary); stroke-width: 3; animation: glow 1.2s ease-in-out 3 }
    .just .ok { animation: pop .6s .2s backwards }
    @keyframes blink { 50% { opacity: .35 } }
    @keyframes glow { 50% { stroke-width: 6; stroke-opacity: .5 } }
    @keyframes pop { 0% { transform: scale(0) } 70% { transform: scale(1.3) } 100% { transform: scale(1) } }
    .ok, .hz, .lock { transform-box: fill-box; transform-origin: center }
    .legend { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 6px }
    .legend li { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border) }
    .legend li > div { flex: 1; min-width: 0 } .legend b { display: block; font-size: 14px } .legend small { color: var(--muted); font-size: 12px }
    .legend .fixed > app-icon { color: var(--primary) } .legend .pending { background: var(--tertiary-soft); border-color: color-mix(in srgb, var(--tertiary) 30%, white) }
    .legend .pending > app-icon { color: var(--tertiary) } .legend .soon { color: var(--muted) }
    .stars { display: inline-flex; gap: 1px; color: var(--border-strong) } .stars .on { color: var(--tertiary) }
    .go { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 10px; border-radius: 8px; background: var(--primary);
          color: #fff; font-size: 13px; font-weight: 600; text-decoration: none; white-space: nowrap }
  `,
})
export class PlantMap {
  plant = input.required<Plant>();
  rooms = computed(() => this.plant().zones.filter((z) => ROOMS[z.id]).map((z) => ({ ...z, r: ROOMS[z.id] })));
}
