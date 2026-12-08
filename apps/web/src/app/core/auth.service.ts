import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_URL } from './api';

const KEY = 'sst_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private _token = signal<string | null>(localStorage.getItem(KEY));
  readonly token = this._token.asReadonly();
  readonly loggedIn = computed(() => !!this._token());

  login(email: string, password: string) {
    return this.http.post<{ accessToken: string }>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((r) => this.set(r.accessToken)));
  }

  register(email: string, password: string, organizationName: string) {
    return this.http.post<{ accessToken: string }>(`${API_URL}/auth/register`, { email, password, organizationName })
      .pipe(tap((r) => this.set(r.accessToken)));
  }

  logout() {
    localStorage.removeItem(KEY);
    this._token.set(null);
  }

  private set(t: string) {
    localStorage.setItem(KEY, t);
    this._token.set(t);
  }
}
