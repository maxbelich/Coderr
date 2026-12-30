import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Login } from './login';

describe('Login', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function createLogin() {
    return TestBed.createComponent(Login).componentInstance;
  }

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
