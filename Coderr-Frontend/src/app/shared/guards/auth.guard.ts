import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_, state) => {
  if (inject(AuthService).isAuthenticated()) return true;

  return createLoginRedirect(inject(Router), state.url);
};

export function createLoginRedirect(router: Router, returnUrl: string): UrlTree {
  return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
}
