import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { errorInterceptor } from '../../shared/interceptors/error.interceptor';
import type { RegistrationRequest } from '../../shared/interfaces/registration-request.interface';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { getApiUrl } from '../../shared/utils/url';
import { Registration } from './registration';

describe('Registration', () => {
  beforeEach(() => {
    sessionStorage.removeItem('coderr-session');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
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

  async function submitRegistration(type: RegistrationRequest['type'] = 'business') {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const data: RegistrationRequest = {
      username: 'alex',
      email: 'alex@example.com',
      password: 'Password1!',
      repeated_password: 'Password1!',
      type,
    };
    const fixture = TestBed.createComponent(Registration);
    fixture.componentInstance.registrationForm().value.set(data);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    button.click();
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne({ method: 'POST', url: getApiUrl('registration/') });
    return { fixture, host, button, request, http, data, navigate };
  }

  it.each(['customer', 'business'] as const)('should register %s once and redirect home', async type => {
    const { fixture, host, button, request, http, data, navigate } = await submitRegistration(type);
    expect(navigate).not.toHaveBeenCalled();
    expect(request.request.body).toEqual(data);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Registrierung läuft');
    expect(host.querySelectorAll('input:disabled')).toHaveLength(6);
    host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    http.expectNone(getApiUrl('registration/'));

    request.flush(
      { user_id: 7, username: data.username, email: data.email, token: 'test' },
      { status: 201, statusText: 'Created' },
    );
    await fixture.whenStable();
    expect(TestBed.inject(AuthService).session()?.user_id).toBe(7);
    http.expectNone(getApiUrl('login/'));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/', { replaceUrl: true });
    expect(button.disabled).toBe(false);
  });

  it('should stay on the form when a created response lacks a valid session', async () => {
    const { fixture, request, navigate, host } = await submitRegistration();
    request.flush({ user_id: 7 }, { status: 201, statusText: 'Created' });
    await fixture.whenStable();
    expect(TestBed.inject(AuthService).session()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('fehlgeschlagen');
  });

  it('should translate duplicate field errors and only clear the edited one', async () => {
    const { fixture, host, request, button, navigate } = await submitRegistration();
    request.flush({
      username: ['A user with that username already exists.'],
      email: ['User with this email already exists.'],
    }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(host.querySelector('#registration-username-error')?.textContent).toContain(
      'Dieser Benutzername ist bereits vergeben.',
    );
    expect(host.querySelector('#registration-email-error')?.textContent).toContain(
      'Diese E-Mail-Adresse ist bereits registriert.',
    );
    expect(button.disabled).toBe(false);
    expect(TestBed.inject(ToastService).currentToast()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();

    const username = host.querySelector<HTMLInputElement>('#registration-username')!;
    username.value = 'alex2';
    username.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(host.querySelector('#registration-username-error')).toBeNull();
    expect(host.querySelector('#registration-email-error')).not.toBeNull();
  });

  it('should show a form error for non-field validation failures and allow a retry', async () => {
    const { fixture, host, button, request, http, navigate } = await submitRegistration();
    request.flush({ non_field_errors: ['Invalid data.'] }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Bitte überprüfe');

    button.click();
    http.expectOne(getApiUrl('registration/')).flush({}, { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(TestBed.inject(ToastService).currentToast()?.type).toBe('error');
    expect(navigate).not.toHaveBeenCalled();
    expect(host.querySelector('input:disabled')).toBeNull();
    expect(button.disabled).toBe(false);
  });

  it('should select customer initially and switch roles through the labels', async () => {
    const fixture = TestBed.createComponent(Registration);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const customer = host.querySelector<HTMLInputElement>('input[value="customer"]')!;
    const business = host.querySelector<HTMLInputElement>('input[value="business"]')!;

    expect(customer.checked).toBe(true);
    expect(business.checked).toBe(false);
    business.labels![0].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.registrationForm.type().value()).toBe('business');
    expect(customer.checked).toBe(false);
    expect(business.checked).toBe(true);
  });

  it('should show four linked errors only after submitting the empty form', async () => {
    const fixture = TestBed.createComponent(Registration);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('[role="alert"]')).toBeNull();

    host.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(host.querySelectorAll('[role="alert"]')).toHaveLength(4);
    for (const field of host.querySelectorAll<HTMLInputElement>('input:not([type="radio"])')) {
      expect(field.getAttribute('aria-invalid')).toBe('true');
      expect(field.getAttribute('aria-describedby')).toBe(field.id + '-error');
      expect(host.querySelector('#' + field.id + '-error')?.textContent?.trim()).toBeTruthy();
    }
  });

  it('should show a mismatch on blur and remove it when corrected', async () => {
    const fixture = TestBed.createComponent(Registration);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const [password, confirmation] = host.querySelectorAll<HTMLInputElement>('input[type="password"]');
    password.value = 'first';
    password.dispatchEvent(new Event('input'));
    confirmation.value = 'second';
    confirmation.dispatchEvent(new Event('input'));
    confirmation.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      'Die Passwörter stimmen nicht überein.',
    );

    confirmation.value = 'first';
    confirmation.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  function createForm() {
    return TestBed.createComponent(Registration).componentInstance.registrationForm;
  }

  it('should start untouched with customer selected and all text fields required', () => {
    const form = createForm();

    expect(form().touched()).toBe(false);
    expect(form.type().value()).toBe('customer');
    expect(form.username().invalid()).toBe(true);
    expect(form.email().invalid()).toBe(true);
    expect(form.password().invalid()).toBe(true);
    expect(form.repeated_password().invalid()).toBe(true);
  });

  it('should reject a blank username, malformed email and matching blank passwords', () => {
    const form = createForm();
    form.username().value.set('   ');
    form.email().value.set('alex@');
    form.password().value.set('   ');
    form.repeated_password().value.set('   ');

    expect(form.username().invalid()).toBe(true);
    expect(form.email().invalid()).toBe(true);
    expect(form.password().invalid()).toBe(true);
    expect(form.repeated_password().invalid()).toBe(true);
  });

  it('should revalidate the confirmation when the original password changes', () => {
    const form = createForm();
    form.password().value.set('Password1!');
    form.repeated_password().value.set('Password1!');
    expect(form.repeated_password().valid()).toBe(true);

    form.password().value.set('Password2!');
    expect(form.repeated_password().invalid()).toBe(true);

    form.repeated_password().value.set('Password2!');
    expect(form.repeated_password().valid()).toBe(true);
  });

  it('should keep valid credentials when switching from customer to business', () => {
    const form = createForm();
    const data = {
      username: 'alex',
      email: 'alex@example.com',
      password: 'Password1!',
      repeated_password: 'Password1!',
    };
    form().value.set({ ...data, type: 'customer' });
    expect(form().valid()).toBe(true);

    form.type().value.set('business');
    expect(form().value()).toEqual({ ...data, type: 'business' });
    expect(form().valid()).toBe(true);
  });
});
