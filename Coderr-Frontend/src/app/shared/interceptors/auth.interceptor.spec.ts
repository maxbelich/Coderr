import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { appConfig } from '../../app.config';
import { AuthService } from '../services/auth.service';
import { getApiUrl } from '../utils/url';

describe('authInterceptor', () => {
  const profile = getApiUrl('profile/7/');
  const session = {
    token: 'test-token',
    username: 'testuser',
    email: 'test@example.com',
    user_id: 7,
  };
  let auth: AuthService;
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    sessionStorage.setItem('coderr-session', JSON.stringify(session));
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    auth = TestBed.inject(AuthService);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    sessionStorage.removeItem('coderr-session');
    backend.verify();
  });

  it('should attach the DRF token to API requests', async () => {
    const url = new URL(profile, document.baseURI).href;
    const result = firstValueFrom(http.get(url));
    const request = backend.expectOne(url);

    expect(request.request.headers.get('Authorization')).toBe('Token test-token');
    request.flush({ id: 7 });
    await expect(result).resolves.toEqual({ id: 7 });
  });

  it('should omit the token after logout', async () => {
    auth.logout();
    const result = firstValueFrom(http.get(profile));
    const request = backend.expectOne(profile);

    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
    await result;
  });

  it.each([
    'https://other.example/api/profile/7/',
    new URL('/media/avatar.jpg', new URL(profile, document.baseURI)).href,
    new URL('/api-other/profile/', new URL(profile, document.baseURI)).href,
  ])('should leave requests outside the API unauthenticated: %s', async url => {
    const result = firstValueFrom(http.get(url));
    const request = backend.expectOne(url);

    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({}, { status: 401, statusText: 'Unauthorized' });
    await expect(result).rejects.toMatchObject({ type: 'unauthorized' });
    expect(auth.isAuthenticated()).toBe(true);
  });

  it.each(['login/?next=home', 'registration/'])(
    'should skip authentication for %s even with an active session',
    async endpoint => {
      const url = getApiUrl(endpoint);
      const result = firstValueFrom(http.post(url, {}));
      const request = backend.expectOne(url);

      expect(request.request.headers.has('Authorization')).toBe(false);
      request.flush({}, { status: 401, statusText: 'Unauthorized' });
      await expect(result).rejects.toMatchObject({ status: 401 });
      expect(auth.isAuthenticated()).toBe(true);
    },
  );

  it('should clear the rejected session before forwarding a normalized 401', async () => {
    const result = firstValueFrom(http.get(profile));
    backend.expectOne(profile).flush({}, { status: 401, statusText: 'Unauthorized' });

    await expect(result).rejects.toMatchObject({ status: 401, type: 'unauthorized' });
    expect(auth.session()).toBeNull();
    expect(sessionStorage.getItem('coderr-session')).toBeNull();
  });

  it('should preserve explicit credentials and ignore their rejection', async () => {
    const headers = { Authorization: 'Token other-test-token' };
    const result = firstValueFrom(http.get(profile, { headers }));
    const request = backend.expectOne(profile);

    expect(request.request.headers.getAll('Authorization')).toEqual([headers.Authorization]);
    request.flush({}, { status: 401, statusText: 'Unauthorized' });
    await expect(result).rejects.toMatchObject({ type: 'unauthorized' });
    expect(auth.session()).toEqual(session);
  });

  it('should keep the session on 403', async () => {
    const result = firstValueFrom(http.get(profile));
    backend.expectOne(profile).flush({}, { status: 403, statusText: 'Forbidden' });

    await expect(result).rejects.toMatchObject({ type: 'forbidden' });
    expect(auth.session()).toEqual(session);
  });

  it('should ignore a late 401 after another login with the same token', async () => {
    const result = firstValueFrom(http.get(profile));
    const pending = backend.expectOne(profile);
    auth.logout();
    const login = firstValueFrom(auth.login({ username: session.username, password: 'test-only' }));
    backend.expectOne(getApiUrl('login/')).flush(session);
    await login;

    pending.flush({}, { status: 401, statusText: 'Unauthorized' });
    await expect(result).rejects.toMatchObject({ type: 'unauthorized' });
    expect(auth.session()).toEqual(session);
  });
});
