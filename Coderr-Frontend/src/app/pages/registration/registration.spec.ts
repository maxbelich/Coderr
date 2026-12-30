import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Registration } from './registration';

describe('Registration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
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
