import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest { title: string; message: string; confirmText?: string; danger?: boolean }

/** Confirmaciones con diálogo propio (el host vive en el layout). */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly current = signal<(ConfirmRequest & { resolve: (ok: boolean) => void }) | null>(null);

  ask(req: ConfirmRequest): Promise<boolean> {
    return new Promise((resolve) => this.current.set({ ...req, resolve }));
  }

  answer(ok: boolean) {
    this.current()?.resolve(ok);
    this.current.set(null);
  }
}
