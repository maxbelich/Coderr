import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { getSafeReturnUrl } from '../utils/return-url';

export const guestGuard: CanActivateFn = route => {
  if (!inject(AuthService).isAuthenticated()) return true;

  const target = getSafeReturnUrl(route.queryParamMap.get('returnUrl'));
  return inject(Router).parseUrl(target);
};
