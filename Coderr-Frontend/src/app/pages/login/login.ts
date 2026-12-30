import { Component, computed, signal } from '@angular/core';
import {
  form,
  FormField as SignalFormField,
  pattern,
  required,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';

import { Button } from '../../shared/components/button/button';
import { FormField } from '../../shared/components/form-field/form-field';
import { Input } from '../../shared/directives/input/input';
import type { LoginRequest } from '../../shared/interfaces/login-request.interface';

@Component({
  imports: [Button, FormField, Input, RouterLink, SignalFormField],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly loginModel = signal<LoginRequest>({
    username: '',
    password: '',
  });

  readonly loginForm = form(this.loginModel, schema => {
    required(schema.username, {
      message: 'Bitte gib deinen Benutzernamen ein.',
    });
    pattern(schema.username, /\S/, {
      message: 'Bitte gib einen gültigen Benutzernamen ein.',
    });

    required(schema.password, {
      message: 'Bitte gib dein Passwort ein.',
    });
    pattern(schema.password, /\S/, {
      message: 'Bitte gib ein gültiges Passwort ein.',
    });
  });

  protected readonly usernameError = computed(() => {
    const field = this.loginForm.username();

    return field.touched() ? field.errors()[0]?.message ?? null : null;
  });

  protected readonly passwordError = computed(() => {
    const field = this.loginForm.password();

    return field.touched() ? field.errors()[0]?.message ?? null : null;
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();

    this.loginForm.username().markAsTouched();
    this.loginForm.password().markAsTouched();
  }
}
