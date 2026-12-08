import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ConfirmService } from '../shared/confirm.service';
import { Icon, IconName } from '../shared/icon';
import { ToastService } from '../shared/toast.service';

const NAV: { path: string; label: string; icon: IconName }[] = [
  { path: 'resumen', label: 'Resumen', icon: 'dashboard' },
  { path: 'capacitaciones', label: 'Capacitaciones', icon: 'trainings' },
  { path: 'resultados', label: 'Resultados', icon: 'results' },
  { path: 'trabajadores', label: 'Trabajadores', icon: 'workers' },
  { path: 'certificados', label: 'Certificados', icon: 'certificates' },
];

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  protected auth = inject(AuthService);
  protected toast = inject(ToastService);
  protected confirm = inject(ConfirmService);
  private router = inject(Router);
  protected readonly nav = NAV;
  protected menuOpen = signal(false);
  protected userMenu = signal(false);

  constructor() {
    this.auth.loadMe().subscribe({ error: () => {} });
  }

  initials() {
    const m = this.auth.me();
    const base = m?.name || m?.email || '';
    return base.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
