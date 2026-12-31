import {
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  disabled,
  email,
  form,
  FormField as SignalFormField,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Button } from '../../shared/components/button/button';
import { FormField } from '../../shared/components/form-field/form-field';
import { Input } from '../../shared/directives/input/input';
import type { ApiError } from '../../shared/interfaces/api-error.interface';
import type { RegistrationRequest } from '../../shared/interfaces/registration-request.interface';
import { AuthService } from '../../shared/services/auth.service';

type RegistrationField = Exclude<keyof RegistrationRequest, 'type'>;
type RegistrationErrors = Partial<Record<RegistrationField, string>>;

@Component({
  imports: [Button, FormField, Input, RouterLink, SignalFormField],
  selector: 'app-registration',
  styleUrl: './registration.scss',
  templateUrl: './registration.html',
})
export class Registration {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly registrationModel = signal<RegistrationRequest>({
    username: '',
    email: '',
    password: '',
    repeated_password: '',
    type: 'customer',
  });

  private readonly serverErrors = signal<RegistrationErrors>({});

  protected readonly isLoading = signal(false);
  protected readonly registrationError = signal<string | null>(null);

  readonly registrationForm = form(this.registrationModel, schema => {
    disabled(schema, () => this.isLoading());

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

    if (!field.touched()) return null;

    return field.errors()[0]?.message ?? this.serverErrors()[name] ?? null;
  }

  protected clearFieldError(name: RegistrationField): void {
    this.registrationError.set(null);

    this.serverErrors.update(errors => {
      const updatedErrors = { ...errors };

      delete updatedErrors[name];

      if (name === 'password') {
        delete updatedErrors.repeated_password;
      }

      return updatedErrors;
    });
  }

protected onSubmit(event: Event): void {
  event.preventDefault();

  if (this.isLoading()) return;

  this.registrationForm().markAsTouched();

  if (this.registrationForm().invalid()) return;

  this.serverErrors.set({});
  this.registrationError.set(null);
  this.isLoading.set(true);

  this.auth.register(this.registrationModel())
    .pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isLoading.set(false)),
    )
    .subscribe({
      next: () => {
        void this.router.navigateByUrl('/', { replaceUrl: true });
      },
      error: (error: ApiError | Error) => this.handleRegistrationError(error),
    });
}

  private handleRegistrationError(error: ApiError | Error): void {
    if (error instanceof Error) {
      this.registrationError.set(
        'Die Registrierung ist fehlgeschlagen. Bitte versuche es erneut.',
      );
      return;
    }

    if (error.type === 'validation') {
      this.handleValidationErrors(error);
      return;
    }

    if (error.type === 'not-found' || error.type === 'unauthorized') {
      this.registrationError.set(
        'Die Registrierung ist derzeit nicht verfügbar.',
      );
    }
  }

  private handleValidationErrors(error: ApiError): void {
    const fields = error.fieldErrors;
    const errors: RegistrationErrors = {};

    if (fields['username']?.length) {
      errors.username = fields['username'].some(message =>
        message.includes('already exists'),
      )
        ? 'Dieser Benutzername ist bereits vergeben.'
        : 'Bitte überprüfe deinen Benutzernamen.';
    }

    if (fields['email']?.length) {
      errors.email = fields['email'].some(message =>
        message.includes('already exists'),
      )
        ? 'Diese E-Mail-Adresse ist bereits registriert.'
        : 'Bitte überprüfe deine E-Mail-Adresse.';
    }

    if (fields['password']?.length) {
      errors.password = 'Bitte überprüfe dein Passwort.';
    }

    if (fields['repeated_password']?.length) {
      errors.repeated_password = 'Bitte überprüfe deine Passwortwiederholung.';
    }

    this.serverErrors.set(errors);

    if (fields['type']?.length) {
      this.registrationError.set('Bitte wähle einen gültigen Kontotyp.');
      return;
    }

    if (error.nonFieldErrors.length || !Object.keys(errors).length) {
      this.registrationError.set('Bitte überprüfe deine Eingaben.');
    }
  }
}
