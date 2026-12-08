import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { googleSignOut } from './google-identity';

const KEY = 'sst_token';

export interface Me {
  id: string; email: string; name: string | null; picture: string | null; role: string;
  organization: { id: string; name: string };
}
type TokenResponse = { accessToken: string };
export type GoogleResponse = TokenResponse | { needsOrganization: true; email: string; name: string | null };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private _token = signal<string | null>(localStorage.getItem(KEY));
  readonly token = this._token.asReadonly();
  readonly loggedIn = computed(() => !!this._token());
  readonly me = signal<Me | null>(null);

  config() {
    return this.http.get<{ googleClientId: string | null }>(`${API_URL}/auth/config`);
  }

  login(email: string, password: string) {
    return this.http.post<TokenResponse>(`${API_URL}/auth/login`, { email, password }).pipe(tap((r) => this.set(r.accessToken)));
  }

  register(email: string, password: string, organizationName: string) {
    return this.http.post<TokenResponse>(`${API_URL}/auth/register`, { email, password, organizationName })
      .pipe(tap((r) => this.set(r.accessToken)));
  }

  google(credential: string, organizationName?: string): Observable<GoogleResponse> {
    return this.http.post<GoogleResponse>(`${API_URL}/auth/google`, { credential, organizationName })
      .pipe(tap((r) => { if ('accessToken' in r) this.set(r.accessToken); }));
  }

  loadMe() {
    return this.http.get<Me>(`${API_URL}/auth/me`).pipe(tap((m) => this.me.set(m)));
  }

  logout() {
    localStorage.removeItem(KEY);
    this._token.set(null);
    this.me.set(null);
    googleSignOut();
  }

  private set(t: string) {
    localStorage.setItem(KEY, t);
    this._token.set(t);
  }
}
