import { HttpClient } from '@angular/common/http';
import { computed, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';

import type { AuthResponse } from '../interfaces/auth-response.interface';
import type { LoginRequest } from '../interfaces/login-request.interface';
import type { RegistrationRequest } from '../interfaces/registration-request.interface';
import { getApiUrl } from '../utils/url';

function parseSession(value: unknown): AuthResponse {
  const { token, username, email, user_id } = (value ?? {}) as Partial<AuthResponse>;

  if (
    typeof token !== 'string' ||
    !token.trim() ||
    typeof username !== 'string' ||
    !username.trim() ||
    typeof email !== 'string' ||
    typeof user_id !== 'number' ||
    !Number.isSafeInteger(user_id) ||
    user_id <= 0
  ) {
    throw new Error('Ungültige Sitzungsdaten.');
  }

  return { token, username, email, user_id };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'coderr-session';
  private readonly currentSession = signal<AuthResponse | null>(this.restoreSession());

  readonly session = this.currentSession.asReadonly();
  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly token = computed(() => this.session()?.token ?? null);

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.authenticate('login/', data);
  }

  register(data: RegistrationRequest): Observable<AuthResponse> {
    return this.authenticate('registration/', data);
  }

  logout(): void {
    this.currentSession.set(null);
    this.clearStorage();
  }

  private authenticate(
    endpoint: string,
    data: LoginRequest | RegistrationRequest,
  ): Observable<AuthResponse> {
    return this.http.post<unknown>(getApiUrl(endpoint), data).pipe(
      map(parseSession),
      tap(session => {
        this.currentSession.set(session);

        try {
          this.document.defaultView?.sessionStorage.setItem(
            this.storageKey,
            JSON.stringify(session),
          );
        } catch {
          this.clearStorage();
        }
      }),
    );
  }

  private restoreSession(): AuthResponse | null {
    try {
      const raw = this.document.defaultView?.sessionStorage.getItem(this.storageKey);

      return raw == null ? null : parseSession(JSON.parse(raw));
    } catch {
      this.clearStorage();
      return null;
    }
  }

  private clearStorage(): void {
    try {
      this.document.defaultView?.sessionStorage.removeItem(this.storageKey);
    } catch {
    }
  }
}
