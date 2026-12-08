import { Component, ElementRef, effect, inject, input } from '@angular/core';
import {
  ArrowDown, ArrowUp, ArrowUpDown, Award, Building2, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, ClipboardList,
  Copy, Download, ExternalLink, Eye, GraduationCap, LayoutDashboard, Link, ListFilter, LogOut, Menu, Pencil, Plus, Power,
  QrCode, RefreshCw, Search, ShieldCheck, Trash2, Users, X, createElement,
} from 'lucide';

/** Íconos permitidos en la app (Lucide). Agregar aquí antes de usar uno nuevo. */
export const ICONS = {
  dashboard: LayoutDashboard, trainings: GraduationCap, results: ClipboardList, workers: Users, certificates: Award,
  search: Search, plus: Plus, filter: ListFilter, download: Download, link: Link, copy: Copy, qr: QrCode, eye: Eye,
  power: Power, trash: Trash2, edit: Pencil, prev: ChevronLeft, next: ChevronRight, sort: ArrowUpDown, sortAsc: ArrowUp,
  sortDesc: ArrowDown, logout: LogOut, menu: Menu, close: X, external: ExternalLink, check: CircleCheck, alert: CircleAlert,
  refresh: RefreshCw, logo: ShieldCheck, organization: Building2,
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
  private el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    effect(() => {
      const svg = createElement(ICONS[this.name()], { width: this.size(), height: this.size(), 'stroke-width': 1.75 });
      this.el.nativeElement.replaceChildren(svg);
    });
  }
}
