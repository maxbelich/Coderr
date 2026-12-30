import {
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  form,
  FormField as SignalFormField,
  pattern,
  required,
} from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Button } from '../../shared/components/button/button';
import { FormField } from '../../shared/components/form-field/form-field';
import { Input } from '../../shared/directives/input/input';
import type { ApiError } from '../../shared/interfaces/api-error.interface';
import type { LoginRequest } from '../../shared/interfaces/login-request.interface';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  imports: [Button, FormField, Input, RouterLink, SignalFormField],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly loginModel = signal<LoginRequest>({
    username: '',
    password: '',
  });

  protected readonly isLoading = signal(false);
  protected readonly loginError = signal<string | null>(null);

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

    if (this.isLoading()) return;

    this.loginForm.username().markAsTouched();
    this.loginForm.password().markAsTouched();

    if (this.loginForm().invalid()) return;

    this.loginError.set(null);
    this.isLoading.set(true);

    this.auth.login(this.loginModel())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: () => {
          void this.router.navigateByUrl(this.getReturnUrl(), {
            replaceUrl: true,
          });
        },
        error: (error: ApiError | Error) => this.handleLoginError(error),
      });
  }

  protected clearLoginError(): void {
    this.loginError.set(null);
  }

  private getReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

    if (!returnUrl) return '/';

    const path = returnUrl.split(/[?#]/, 1)[0];

    const allowedPaths = [
      '/',
      '/offers',
      '/my-profile',
      '/legal-notice',
      '/privacy-policy',
    ];

    const detailRoute = /^\/(offers|business-profile|customer-profile)\/[1-9]\d*$/;

    if (allowedPaths.includes(path) || detailRoute.test(path)) {
      return returnUrl;
    }

    return '/';
  }

  private handleLoginError(error: ApiError | Error): void {
    if (error instanceof Error) {
      this.loginError.set('Die Anmeldung ist fehlgeschlagen. Bitte versuche es erneut.');
      return;
    }

    if (error.type === 'validation' || error.type === 'unauthorized') {
      this.loginError.set('Benutzername oder Passwort ist falsch.');
      return;
    }

    if (error.type === 'not-found') {
      this.loginError.set('Die Anmeldung ist derzeit nicht verfügbar.');
    }
  }
}
