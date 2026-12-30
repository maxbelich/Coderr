import { computed, inject, Injectable, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';

import type { ApiError } from '../interfaces/api-error.interface';
import { AuthService } from './auth.service';
import { ProfileService } from './profile.service';

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfileService);
  private readonly revision = signal(0);

  private readonly request = computed(() => ({
    session: this.auth.session(),
    revision: this.revision(),
  }));

  private readonly result = toSignal(
    toObservable(this.request).pipe(
      switchMap(request => {
        if (!request.session) return of(null);

        return this.profiles.getProfile(request.session.user_id).pipe(
          map(profile => ({ request, profile, error: null })),
          catchError((error: ApiError) => of({ request, profile: null, error })),
        );
      }),
    ),
  );

  private readonly current = computed(() => {
    const result = this.result();
    return result?.request === this.request() ? result : null;
  });

  readonly profile = computed(() => this.current()?.profile ?? null);
  readonly role = computed(() => this.profile()?.type ?? null);
  readonly isCustomer = computed(() => this.role() === 'customer');
  readonly isBusiness = computed(() => this.role() === 'business');
  readonly loading = computed(() => !!this.auth.session() && !this.current());
  readonly error = computed(() => this.current()?.error ?? null);

  reload(): void {
    if (this.auth.session()) {
      this.revision.update(value => value + 1);
    }
  }
}
