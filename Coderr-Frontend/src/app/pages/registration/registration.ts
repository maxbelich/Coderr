import { Component, signal } from '@angular/core';
import {
  email,
  form,
  FormField as SignalFormField,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';

import { Button } from '../../shared/components/button/button';
import { FormField } from '../../shared/components/form-field/form-field';
import { Input } from '../../shared/directives/input/input';
import type { RegistrationRequest } from '../../shared/interfaces/registration-request.interface';

type RegistrationField = Exclude<keyof RegistrationRequest, 'type'>;

@Component({
  imports: [Button, FormField, Input, RouterLink, SignalFormField],
  selector: 'app-registration',
  styleUrl: './registration.scss',
  templateUrl: './registration.html',
})
export class Registration {
  private readonly registrationModel = signal<RegistrationRequest>({
    username: '',
    email: '',
    password: '',
    repeated_password: '',
    type: 'customer',
  });

  readonly registrationForm = form(this.registrationModel, schema => {
    required(schema.username, {
      message: 'Bitte gib einen Benutzernamen ein.',
    });
    pattern(schema.username, /\S/, {
      message: 'Bitte gib einen gültigen Benutzernamen ein.',
    });

    required(schema.email, {
      message: 'Bitte gib deine E-Mail-Adresse ein.',
    });
    email(schema.email, {
      message: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    });

    required(schema.password, {
      message: 'Bitte gib ein Passwort ein.',
    });
    pattern(schema.password, /\S/, {
      message: 'Bitte gib ein gültiges Passwort ein.',
    });

    required(schema.repeated_password, {
      message: 'Bitte wiederhole dein Passwort.',
    });
    pattern(schema.repeated_password, /\S/, {
      message: 'Bitte gib ein gültiges Passwort ein.',
    });

    validate(schema.repeated_password, ({ value, valueOf }) => {
      const password = valueOf(schema.password);
      const repeatedPassword = value();

      if (!repeatedPassword || repeatedPassword === password) {
        return null;
      }

      return {
        kind: 'passwordMismatch',
        message: 'Die Passwörter stimmen nicht überein.',
      };
    });
  });

  protected getFieldError(name: RegistrationField): string | null {
    const field = this.registrationForm[name]();

    return field.touched() ? field.errors()[0]?.message ?? null : null;
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    this.registrationForm().markAsTouched();
  }
}
