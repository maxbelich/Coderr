import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Input } from '../../directives/input/input';
import { FormField } from './form-field';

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
  `,
})
class TestHost {
  readonly error = signal<string | null>(null);
}

describe('FormField', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);

    await fixture.whenStable();

    host = fixture.nativeElement as HTMLElement;
  });

  it('should render the label', () => {
    const label = host.querySelector('label');

    expect(label?.textContent?.trim()).toBe('Benutzername');
  });

  it('should associate the label with the input', () => {
    const label = host.querySelector('label');
    const input = host.querySelector('input');

    expect(label?.control).toBe(input);
  });

  it('should render the projected input', () => {
    const input = host.querySelector('input');

    expect(input).not.toBeNull();
    expect(input?.id).toBe('username');
  });

  it('should preserve the input directive', () => {
    const input = host.querySelector('input');

    expect(input?.classList.contains('app-input')).toBe(true);
  });

  it('should not render an error message by default', () => {
    expect(host.querySelector('.error-message')).toBeNull();
  });

  it('should display an error message', async () => {
    fixture.componentInstance.error.set('Benutzername ist erforderlich.');

    await fixture.whenStable();

    const error = host.querySelector('.error-message');

    expect(error?.textContent?.trim()).toBe('Benutzername ist erforderlich.');
  });

  it('should generate an error ID from the input ID', async () => {
    fixture.componentInstance.error.set('Ungültiger Benutzername.');

    await fixture.whenStable();

    const error = host.querySelector('.error-message');

    expect(error?.id).toBe('username-error');
  });

  it('should expose the error message as an alert', async () => {
    fixture.componentInstance.error.set('Ungültiger Benutzername.');

    await fixture.whenStable();

    const error = host.querySelector('.error-message');

    expect(error?.getAttribute('role')).toBe('alert');
  });

  it('should remove the error message when the error is cleared', async () => {
    fixture.componentInstance.error.set('Ungültiger Benutzername.');

    await fixture.whenStable();

    expect(host.querySelector('.error-message')).not.toBeNull();

    fixture.componentInstance.error.set(null);

    await fixture.whenStable();

    expect(host.querySelector('.error-message')).toBeNull();
  });
});
