import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <main class="card">
      <h1>SST Evidencia</h1>
      <p class="sub">{{ registering() ? 'Crea la cuenta de tu empresa' : 'Ingresa con tu correo' }}</p>
      <form (ngSubmit)="submit()">
        @if (registering()) {
          <label>Empresa <input name="org" [(ngModel)]="org" required minlength="2" /></label>
        }
        <label>Correo <input name="email" type="email" [(ngModel)]="email" required /></label>
        <label>Contraseña <input name="pw" type="password" [(ngModel)]="password" required minlength="8" /></label>
        @if (error()) { <p class="err">{{ error() }}</p> }
        <button [disabled]="busy()">{{ registering() ? 'Registrarme' : 'Entrar' }}</button>
      </form>
      <button class="link" (click)="registering.set(!registering())">
        {{ registering() ? 'Ya tengo cuenta' : 'Crear cuenta' }}
      </button>
    </main>
  `,
  styles: `
    .card { max-width: 380px; margin: 10vh auto; padding: 24px; font-family: system-ui, sans-serif; }
    h1 { margin: 0 0 4px } .sub { color: #666; margin: 0 0 16px }
    label { display: block; margin-bottom: 12px; font-size: 14px }
    input { display: block; width: 100%; padding: 10px; margin-top: 4px; box-sizing: border-box; }
    button { padding: 10px 16px; width: 100%; cursor: pointer }
    .link { background: none; border: 0; color: #0a58ca; margin-top: 8px }
    .err { color: #b00020 }
  `,
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  email = ''; password = ''; org = '';
  registering = signal(false);
  busy = signal(false);
  error = signal('');

  submit() {
    this.busy.set(true); this.error.set('');
    const req = this.registering()
      ? this.auth.register(this.email, this.password, this.org)
      : this.auth.login(this.email, this.password);
    req.subscribe({
      next: () => this.router.navigate(['/panel']),
      error: (e) => {
        this.error.set(e.error?.message?.toString() ?? 'No se pudo completar la solicitud');
        this.busy.set(false);
      },
    });
  }
}
