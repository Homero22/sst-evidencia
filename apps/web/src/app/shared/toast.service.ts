import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; text: string; kind: 'info' | 'error' }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private n = 0;

  info(text: string) { this.push(text, 'info'); }
  error(text: string) { this.push(text, 'error'); }

  /** Mensaje legible a partir de un error HTTP de la API. */
  fromHttp(e: any, fallback = 'Ocurrió un error') {
    this.error([e?.error?.message].flat().filter(Boolean).join(' ') || fallback);
  }

  dismiss(id: number) { this.toasts.update((t) => t.filter((x) => x.id !== id)); }

  private push(text: string, kind: Toast['kind']) {
    const id = ++this.n;
    this.toasts.update((t) => [...t, { id, text, kind }]);
    setTimeout(() => this.dismiss(id), kind === 'error' ? 6000 : 3500);
  }
}
