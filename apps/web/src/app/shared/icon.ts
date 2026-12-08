import { Component, ElementRef, effect, inject, input } from '@angular/core';
import {
  ArrowDown, ArrowUp, ArrowUpDown, Award, Building2, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, ClipboardList,
  Copy, Download, ExternalLink, Eye, GraduationCap, LayoutDashboard, Link, ListFilter, LogOut, Menu, Pencil, Plus, Power,
  QrCode, RefreshCw, Search, ShieldCheck, Trash2, Users, X, createElement,
  ArrowRight, BadgeCheck, CircleX, Clock, Compass, Crosshair, Dumbbell, Flag, Hand, Info, Layers, Lightbulb, Lock, Move,
  Play, Pointer, Printer, RotateCcw, ScanEye, ShieldX, Star, Target, Timer, TriangleAlert, Trophy, ZoomIn, ZoomOut,
} from 'lucide';

/** Íconos permitidos en la app (Lucide). Agregar aquí antes de usar uno nuevo. */
export const ICONS = {
  dashboard: LayoutDashboard, trainings: GraduationCap, results: ClipboardList, workers: Users, certificates: Award,
  search: Search, plus: Plus, filter: ListFilter, download: Download, link: Link, copy: Copy, qr: QrCode, eye: Eye,
  power: Power, trash: Trash2, edit: Pencil, prev: ChevronLeft, next: ChevronRight, sort: ArrowUpDown, sortAsc: ArrowUp,
  sortDesc: ArrowDown, logout: LogOut, menu: Menu, close: X, external: ExternalLink, check: CircleCheck, alert: CircleAlert,
  refresh: RefreshCw, logo: ShieldCheck, organization: Building2,
  // Flujo del trabajador y juego
  arrowRight: ArrowRight, verified: BadgeCheck, invalid: ShieldX, wrong: CircleX, clock: Clock, timer: Timer, target: Target,
  hint: Lightbulb, star: Star, trophy: Trophy, lock: Lock, info: Info, warning: TriangleAlert, play: Play, print: Printer,
  retry: RotateCcw, zoomIn: ZoomIn, zoomOut: ZoomOut, hand: Hand, move: Move, pointer: Pointer, flag: Flag,
  // Insignias (el id de la insignia es la clave)
  entrenado: Dumbbell, autonomo: Compass, 'ojo-halcon': ScanEye, 'pulso-firme': Crosshair, 'maestro-controles': Layers,
  'a-la-primera': Flag,
} as const;
export type IconName = keyof typeof ICONS;

@Component({
  selector: 'app-icon',
  template: '',
  host: { 'aria-hidden': 'true' },
  styles: ':host { display: inline-flex; line-height: 0; flex: none }',
})
export class Icon {
  name = input.required<IconName>();
  size = input(18);
  /** Relleno con el color del texto (p. ej. estrella ganada). */
  filled = input(false);
  private el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    effect(() => {
      const svg = createElement(ICONS[this.name()], { width: this.size(), height: this.size(), 'stroke-width': 1.75, fill: this.filled() ? 'currentColor' : 'none' });
      this.el.nativeElement.replaceChildren(svg);
    });
  }
}
