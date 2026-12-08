import { AfterViewInit, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { renderGoogleButton } from '../../core/google-identity';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-login',
  imports: [FormsModule, Icon],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements AfterViewInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private googleEl = viewChild<ElementRef<HTMLDivElement>>('google');

  mode = signal<'login' | 'register'>('login');
  email = ''; password = ''; org = '';
  busy = signal(false);
  error = signal('');
  googleEnabled = signal(false);
  /** Cuenta de Google nueva: falta el nombre de la empresa para crear el cliente. */
  pendingGoogle = signal<{ credential: string; email: string } | null>(null);

  ngAfterViewInit() {
    if (this.auth.loggedIn()) { this.router.navigate(['/app']); return; }
    this.auth.config().subscribe({
      next: (c) => {
        if (!c.googleClientId) return;
        this.googleEnabled.set(true);
        setTimeout(() => {
          const el = this.googleEl()?.nativeElement;
          if (el) renderGoogleButton(el, c.googleClientId!, (cred) => this.onGoogle(cred))
            .catch(() => this.error.set('No se pudo cargar el acceso con Google'));
        });
      },
    });
  }

  submit() {
    this.busy.set(true); this.error.set('');
    const req = this.mode() === 'register'
      ? this.auth.register(this.email, this.password, this.org)
      : this.auth.login(this.email, this.password);
    req.subscribe({ next: () => this.done(), error: (e) => this.fail(e) });
  }

  onGoogle(credential: string, organizationName?: string) {
    this.busy.set(true); this.error.set('');
    this.auth.google(credential, organizationName).subscribe({
      next: (r) => {
        if ('needsOrganization' in r) { this.pendingGoogle.set({ credential, email: r.email }); this.busy.set(false); return; }
        this.done();
      },
      error: (e) => this.fail(e),
    });
  }

  finishGoogle() {
    const p = this.pendingGoogle();
    if (p && this.org.trim().length >= 2) this.onGoogle(p.credential, this.org.trim());
  }

  private done() { this.router.navigate(['/app']); }

  private fail(e: any) {
    this.error.set([e?.error?.message].flat().filter(Boolean).join(' ') || 'No se pudo completar la solicitud');
    this.busy.set(false);
  }
}
