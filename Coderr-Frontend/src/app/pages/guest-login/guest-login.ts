import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import type { ApiError } from '../../shared/interfaces/api-error.interface';
import type { UserType } from '../../shared/interfaces/user-type';
import { AuthService } from '../../shared/services/auth.service';
import { getSafeReturnUrl } from '../../shared/utils/return-url';
import { guestAccounts } from './guest-accounts';

interface GuestRole {
  readonly type: UserType;
  readonly title: string;
  readonly description: string;
  readonly avatar: string;
}

@Component({
  selector: 'app-guest-login',
  imports: [RouterLink],
  templateUrl: './guest-login.html',
  styleUrl: './guest-login.scss',
})
export class GuestLogin {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly pendingRole = signal<UserType | null>(null);
  protected readonly loginError = signal<string | null>(null);

  protected readonly roles: readonly GuestRole[] = [
    {
      type: 'customer',
      title: 'Kunde',
      description: 'Ich suche Unterstützung',
      avatar: 'images/avatar-jannik.webp',
    },
    {
      type: 'business',
      title: 'Anbieter',
      description: 'Ich biete Leistungen an',
      avatar: 'images/avatar-mila.webp',
    },
  ];

  protected loginAs(type: UserType): void {
    if (this.pendingRole()) return;

    this.loginError.set(null);
    this.pendingRole.set(type);

    this.auth.login(guestAccounts[type])
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pendingRole.set(null)),
      )
      .subscribe({
        next: () => {
          const target = this.route.snapshot.queryParamMap.get('returnUrl');
          void this.router.navigateByUrl(getSafeReturnUrl(target), { replaceUrl: true });
        },
        error: (error: ApiError | Error) => {
          if (error instanceof Error || ['validation', 'unauthorized', 'not-found'].includes(error.type)) {
            this.loginError.set('Der Gastzugang ist derzeit nicht verfügbar. Bitte versuche es erneut.');
          }
        },
      });
  }
}
