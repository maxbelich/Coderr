import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { errorInterceptor } from '../../shared/interceptors/error.interceptor';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { getApiUrl } from '../../shared/utils/url';
import { Login } from './login';

describe('Login', () => {
  beforeEach(() => {
    sessionStorage.removeItem('coderr-session');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', component: Login }]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.removeItem('coderr-session');
    TestBed.inject(HttpTestingController).verify();
  });

  function createLogin() {
    return TestBed.createComponent(Login).componentInstance;
  }

  async function submitLogin() {
    const fixture = TestBed.createComponent(Login);
    const host = fixture.nativeElement as HTMLElement;
    const form = fixture.componentInstance.loginForm;
    form.username().value.set('alex');
    form.password().value.set(' a ');
    await fixture.whenStable();

    const button = host.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    button.click();
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne({ method: 'POST', url: getApiUrl('login/') });
    return { fixture, host, button, request };
  }

  it('should submit once, show the pending state and establish the session', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const { fixture, host, button, request } = await submitLogin();
    expect(request.request.body).toEqual({ username: 'alex', password: ' a ' });
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Anmeldung läuft');
    expect(host.querySelector('input')!.matches(':disabled')).toBe(true);
    host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    TestBed.inject(HttpTestingController).expectNone(getApiUrl('login/'));

    request.flush({ user_id: 7, username: 'alex', email: 'alex@example.com', token: 'test' });
    await fixture.whenStable();
    expect(TestBed.inject(AuthService).session()?.user_id).toBe(7);
    expect(navigate).toHaveBeenCalledWith('/', { replaceUrl: true });
    expect(button.disabled).toBe(false);
  });

  it.each([
    ['/offers/42?tab=details#reviews', '/offers/42?tab=details#reviews'],
    ['/my-profile', '/my-profile'],
    ['https://example.org', '/'],
    ['//example.org', '/'],
    ['/offers/%2Fexample.org', '/'],
    ['/login?returnUrl=/login', '/'],
    ['/registration', '/'],
    ['/unknown', '/'],
  ])('should handle returnUrl %s after successful login', async (returnUrl, expected) => {
    const router = TestBed.inject(Router);
    await router.navigate(['/login'], { queryParams: { returnUrl } });
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const { request } = await submitLogin();
    expect(navigate).not.toHaveBeenCalled();

    request.flush({ user_id: 7, username: 'alex', email: 'alex@example.com', token: 'test' });
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(expected, { replaceUrl: true });
  });

  it('should clear the credentials error when editing and allow another attempt', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const { fixture, host, button, request } = await submitLogin();
    request.flush({ detail: ['Invalid credentials.'] }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      'Benutzername oder Passwort ist falsch.',
    );
    expect(TestBed.inject(ToastService).currentToast()).toBeNull();
    expect(button.disabled).toBe(false);

    const password = host.querySelector<HTMLInputElement>('#login-password')!;
    password.value = 'new-password';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')).toBeNull();
    button.click();
    const retry = TestBed.inject(HttpTestingController).expectOne(getApiUrl('login/'));
    expect(retry.request.body.password).toBe('new-password');
    retry.flush({}, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    expect(navigate).not.toHaveBeenCalled();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      'Benutzername oder Passwort ist falsch.',
    );
  });

  it('should leave server errors to the global toast and unlock the form', async () => {
    const { fixture, host, button, request } = await submitLogin();
    request.flush({}, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(TestBed.inject(ToastService).currentToast()?.type).toBe('error');
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(button.disabled).toBe(false);
    expect(host.querySelector('input')!.matches(':disabled')).toBe(false);
  });

  it('should require both credentials and start untouched', () => {
    const form = createLogin().loginForm;

    expect(form.username().invalid()).toBe(true);
    expect(form.password().invalid()).toBe(true);
    expect(form().touched()).toBe(false);
  });

  it('should reject whitespace-only credentials', () => {
    const form = createLogin().loginForm;
    form.username().value.set('   ');
    form.password().value.set('   ');

    expect(form.username().invalid()).toBe(true);
    expect(form.password().invalid()).toBe(true);
  });

  it('should accept a username and preserve the password as entered', () => {
    const form = createLogin().loginForm;
    form.username().value.set('alex');
    form.password().value.set(' a ');

    expect(form().valid()).toBe(true);
    expect(form.password().value()).toBe(' a ');
  });

  it('should show both errors on empty submit and clear the corrected field', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const username = host.querySelector<HTMLInputElement>('#login-username')!;
    const password = host.querySelector<HTMLInputElement>('#login-password')!;

    expect(host.querySelector('[role="alert"]')).toBeNull();
    host.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    for (const field of [username, password]) {
      expect(field.getAttribute('aria-invalid')).toBe('true');
      expect(field.getAttribute('aria-describedby')).toBe(field.id + '-error');
      expect(host.querySelector('#' + field.id + '-error')?.textContent?.trim()).toBeTruthy();
    }

    username.value = 'alex';
    username.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(username.hasAttribute('aria-describedby')).toBe(false);
    expect(host.querySelector('#login-username-error')).toBeNull();
    expect(password.getAttribute('aria-invalid')).toBe('true');
  });

  it('should show the password error on blur without flagging the untouched username', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    host.querySelector('input[type="password"]')!.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(host.querySelector('#login-password-error')).not.toBeNull();
    expect(host.querySelector('#login-username-error')).toBeNull();
  });
});
