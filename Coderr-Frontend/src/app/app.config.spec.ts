import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { appConfig } from './app.config';
import { CurrentUserService } from './shared/services/current-user.service';
import { getApiUrl } from './shared/utils/url';

describe('Application configuration', () => {
  const storageKey = 'coderr-theme';
  const sessionKey = 'coderr-session';

  beforeEach(() => {
    sessionStorage.removeItem(sessionKey);
    localStorage.removeItem(storageKey);
    document.documentElement.removeAttribute('data-theme');

    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
  });

  afterEach(() => {
    sessionStorage.removeItem(sessionKey);
    localStorage.removeItem(storageKey);
    document.documentElement.removeAttribute('data-theme');
    TestBed.inject(HttpTestingController).verify();
  });

  it('should load the saved session profile on startup before any component requests it', async () => {
    const session = { user_id: 7, username: 'alex', email: 'alex@example.com', token: 'test-a' };
    sessionStorage.setItem(sessionKey, JSON.stringify(session));

    await TestBed.inject(ApplicationInitStatus).donePromise;
    TestBed.tick();

    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne({ method: 'GET', url: getApiUrl('profile/7/') });
    expect(request.request.headers.get('Authorization')).toBe('Token test-a');
    request.flush({ user: 7, type: 'customer' });

    expect(TestBed.inject(CurrentUserService).role()).toBe('customer');
  });

  it('should provide the HTTP client', () => {
    expect(TestBed.inject(HttpClient)).toBeInstanceOf(HttpClient);
  });

  it('should initialize the default theme on application startup', async () => {
    await TestBed.inject(ApplicationInitStatus).donePromise;

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('should restore the saved theme on application startup', async () => {
    localStorage.setItem(storageKey, 'dark');

    await TestBed.inject(ApplicationInitStatus).donePromise;

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
