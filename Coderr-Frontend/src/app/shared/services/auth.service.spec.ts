import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';

import type { AuthResponse } from '../interfaces/auth-response.interface';
import { getApiUrl } from '../utils/url';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const key = 'coderr-session';
  const credentials = { username: 'testuser', password: 'test-only' };
  const response: AuthResponse = {
    token: 'test-token',
    username: credentials.username,
    email: 'test@example.com',
    user_id: 7,
  };
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.removeItem(key);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.removeItem(key);
    http.verify();
  });

  it('should log in and persist only the session fields', async () => {
    const auth = TestBed.inject(AuthService);
    const result = firstValueFrom(auth.login(credentials));
    const request = http.expectOne({ method: 'POST', url: getApiUrl('login/') });

    expect(request.request.body).toEqual(credentials);
    expect(auth.isAuthenticated()).toBe(false);
    request.flush({ ...response, extra: 'ignored' });

    expect(await result).toEqual(response);
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.token()).toBe(response.token);
    expect(JSON.parse(sessionStorage.getItem(key)!)).toEqual(response);
  });

  it('should start a session after registration', async () => {
    const auth = TestBed.inject(AuthService);
    const registration = {
      ...credentials,
      email: response.email,
      repeated_password: credentials.password,
      type: 'business' as const,
    };
    const result = firstValueFrom(auth.register(registration));
    const request = http.expectOne({ method: 'POST', url: getApiUrl('registration/') });

    expect(request.request.body).toEqual(registration);
    request.flush(response, { status: 201, statusText: 'Created' });
    await result;

    expect(auth.session()).toEqual(response);
    expect(JSON.parse(sessionStorage.getItem(key)!)).toEqual(response);
  });

  it('should restore a session on startup and clear it on logout', () => {
    sessionStorage.setItem(key, JSON.stringify(response));
    const auth = TestBed.inject(AuthService);

    expect(auth.session()).toEqual(response);
    expect(auth.isAuthenticated()).toBe(true);
    auth.logout();

    expect(auth.session()).toBeNull();
    expect(auth.token()).toBeNull();
    expect(auth.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem(key)).toBeNull();
  });

  it.each(['{', JSON.stringify({ ...response, token: '' }), JSON.stringify({ ...response, user_id: -1 })])(
    'should discard invalid stored data (case %#)',
    stored => {
      sessionStorage.setItem(key, stored);
      expect(TestBed.inject(AuthService).session()).toBeNull();
      expect(sessionStorage.getItem(key)).toBeNull();
    },
  );

  it('should forward failed logins without creating a session', async () => {
    const auth = TestBed.inject(AuthService);
    const result = firstValueFrom(auth.login(credentials));
    http.expectOne(getApiUrl('login/')).flush({}, { status: 400, statusText: 'Bad Request' });

    await expect(result).rejects.toMatchObject({ status: 400 });
    expect(auth.session()).toBeNull();
    expect(sessionStorage.getItem(key)).toBeNull();
  });

  it('should keep login usable in memory if storage writes fail', async () => {
    const auth = TestBed.inject(AuthService);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    const result = firstValueFrom(auth.login(credentials));
    http.expectOne(getApiUrl('login/')).flush(response);
    await result;

    expect(auth.session()).toEqual(response);
    expect(sessionStorage.getItem(key)).toBeNull();
  });
});
