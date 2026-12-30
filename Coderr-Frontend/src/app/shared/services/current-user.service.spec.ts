import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { AuthResponse } from '../interfaces/auth-response.interface';
import { errorInterceptor } from '../interceptors/error.interceptor';
import { getApiUrl } from '../utils/url';
import { AuthService } from './auth.service';
import { CurrentUserService } from './current-user.service';

describe('CurrentUserService', () => {
  const customer = { user_id: 7, username: 'alex', email: 'alex@example.com', token: 'test-a' };
  const business = { user_id: 9, username: 'sam', email: 'sam@example.com', token: 'test-b' };
  const session = signal<AuthResponse | null>(null);
  let http: HttpTestingController;

  beforeEach(() => {
    session.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { session: session.asReadonly() } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  function profileRequest(id: number) {
    TestBed.tick();
    return http.expectOne(getApiUrl(`profile/${id}/`));
  }

  it('should skip anonymous requests and clear the loaded profile on logout', () => {
    const user = TestBed.inject(CurrentUserService);
    user.reload();
    TestBed.tick();
    expect(user.loading()).toBe(false);
    http.expectNone(() => true);

    session.set(customer);
    profileRequest(7).flush({ user: 7, type: 'customer' });
    expect(user.isCustomer()).toBe(true);

    session.set(null);
    expect(user.profile()).toBeNull();
    expect(user.role()).toBeNull();
    expect(user.loading()).toBe(false);
    expect(user.error()).toBeNull();
  });

  it('should load a restored session and hide the previous role immediately on account change', () => {
    session.set(customer);
    const user = TestBed.inject(CurrentUserService);
    expect(user.loading()).toBe(true);
    profileRequest(7).flush({ user: 7, type: 'customer' });
    expect(user.isCustomer()).toBe(true);

    session.set(business);
    expect(user.profile()).toBeNull();
    expect(user.isCustomer()).toBe(false);
    expect(user.isBusiness()).toBe(false);
    expect(user.loading()).toBe(true);

    profileRequest(9).flush({ user: 9, type: 'business' });
    expect(user.isBusiness()).toBe(true);
    expect(user.loading()).toBe(false);
  });

  it('should cancel pending requests on account change and logout', () => {
    session.set(customer);
    const user = TestBed.inject(CurrentUserService);
    const first = profileRequest(7);
    session.set(business);
    const second = profileRequest(9);
    expect(first.cancelled).toBe(true);

    session.set(null);
    TestBed.tick();
    expect(second.cancelled).toBe(true);
    expect(user.role()).toBeNull();
  });

  it('should allow a retry after a failed profile request without assuming a role', () => {
    session.set(customer);
    const user = TestBed.inject(CurrentUserService);
    profileRequest(7).flush({}, { status: 404, statusText: 'Not Found' });
    expect(user.error()).toMatchObject({ type: 'not-found' });
    expect(user.role()).toBeNull();
    expect(user.loading()).toBe(false);

    user.reload();
    expect(user.error()).toBeNull();
    expect(user.loading()).toBe(true);
    profileRequest(7).flush({ user: 7, type: 'customer' });
    expect(user.role()).toBe('customer');
  });
});
