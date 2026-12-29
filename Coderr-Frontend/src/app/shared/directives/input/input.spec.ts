import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormField } from '../../components/form-field/form-field';
import { Input } from './input';

@Component({
  imports: [Input],
  template: `
    <input appInput type="text" placeholder="Dein Benutzername" />
    <input appInput type="email" autocomplete="email" />
    <input appInput type="password" required />
    <input appInput type="text" disabled />
    <input appInput type="text" aria-invalid="true" />
    <input type="text" />
  `,
})
class TestHost {}

@Component({
  imports: [FormField, Input],
  template: `
    <app-form-field
      label="Benutzername"
      inputId="username"
      [error]="error()"
    >
      <input appInput id="username" type="text" />
    </app-form-field>

    <app-form-field
      label="Passwort"
      inputId="password"
      [error]="passwordError()"
    >
      <input
        appInput
        id="password"
        type="password"
        aria-describedby="password-hint"
      />
    </app-form-field>

    <p id="password-hint">Mindestens acht Zeichen.</p>
  `,
})
class FormFieldTestHost {
  readonly error = signal<string | null>(null);
  readonly passwordError = signal<string | null>(null);
}

describe('Input', () => {
  let fixture: ComponentFixture<TestHost>;
  let inputs: NodeListOf<HTMLInputElement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);

    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    inputs = host.querySelectorAll('input');
  });

  it('should apply the input class', () => {
    expect(inputs[0].classList.contains('app-input')).toBe(true);
  });

  it('should preserve the placeholder', () => {
    expect(inputs[0].placeholder).toBe('Dein Benutzername');
  });

  it('should preserve the email type', () => {
    expect(inputs[1].type).toBe('email');
  });

  it('should preserve the autocomplete attribute', () => {
    expect(inputs[1].autocomplete).toBe('email');
  });

  it('should preserve the password type', () => {
    expect(inputs[2].type).toBe('password');
  });

  it('should preserve the required state', () => {
    expect(inputs[2].required).toBe(true);
  });

  it('should preserve the disabled state', () => {
    expect(inputs[3].disabled).toBe(true);
  });

  it('should preserve the invalid state', () => {
    expect(inputs[4].getAttribute('aria-invalid')).toBe('true');
  });

  it('should leave inputs without the directive unchanged', () => {
    expect(inputs[5].classList.contains('app-input')).toBe(false);
  });
});

describe('Input with FormField', () => {
  let fixture: ComponentFixture<FormFieldTestHost>;
  let username: HTMLInputElement;
  let password: HTMLInputElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormFieldTestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(FormFieldTestHost);

    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;

    username = host.querySelector('#username') as HTMLInputElement;
    password = host.querySelector('#password') as HTMLInputElement;
  });

  it('should not mark a valid input as invalid', () => {
    expect(username.hasAttribute('aria-invalid')).toBe(false);
  });

  it('should not reference a missing error message', () => {
    expect(username.hasAttribute('aria-describedby')).toBe(false);
  });

  it('should mark the input as invalid when an error exists', async () => {
    fixture.componentInstance.error.set('Benutzername ist erforderlich.');

    await fixture.whenStable();

    expect(username.getAttribute('aria-invalid')).toBe('true');
  });

  it('should associate the input with its error message', async () => {
    fixture.componentInstance.error.set('Benutzername ist erforderlich.');

    await fixture.whenStable();

    expect(username.getAttribute('aria-describedby')).toBe('username-error');
  });

  it('should remove error attributes when the error is cleared', async () => {
    fixture.componentInstance.error.set('Ungültiger Benutzername.');

    await fixture.whenStable();

    fixture.componentInstance.error.set(null);

    await fixture.whenStable();

    expect(username.hasAttribute('aria-invalid')).toBe(false);
    expect(username.hasAttribute('aria-describedby')).toBe(false);
  });

  it('should preserve an existing description', () => {
    expect(password.getAttribute('aria-describedby')).toBe('password-hint');
  });

  it('should combine an existing description with the error ID', async () => {
    fixture.componentInstance.passwordError.set('Passwort ist zu kurz.');

    await fixture.whenStable();

    expect(password.getAttribute('aria-describedby')).toBe(
      'password-hint password-error'
    );
  });

  it('should restore the original description after clearing an error', async () => {
    fixture.componentInstance.passwordError.set('Passwort ist zu kurz.');

    await fixture.whenStable();

    fixture.componentInstance.passwordError.set(null);

    await fixture.whenStable();

    expect(password.getAttribute('aria-describedby')).toBe('password-hint');
  });

  it('should keep error states independent between fields', async () => {
    fixture.componentInstance.error.set('Benutzername ist erforderlich.');

    await fixture.whenStable();

    expect(username.getAttribute('aria-invalid')).toBe('true');
    expect(password.hasAttribute('aria-invalid')).toBe(false);
  });
});
