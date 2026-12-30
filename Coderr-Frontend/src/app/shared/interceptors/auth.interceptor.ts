import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { DOCUMENT, inject } from '@angular/core';
import { tap } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { getApiUrl } from '../utils/url';

function requiresToken(url: string, document: Document): boolean {
  const api = new URL(getApiUrl(''), document.location.href);
  const target = URL.parse(url, document.baseURI);

  if (!target || target.origin !== api.origin || !target.pathname.startsWith(api.pathname)) {
    return false;
  }

  const endpoint = target.pathname.slice(api.pathname.length).replace(/\/+$/, '');

  return endpoint !== 'login' && endpoint !== 'registration';
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!requiresToken(request.url, inject(DOCUMENT)) || request.headers.has('Authorization')) {
    return next(request);
  }

  const auth = inject(AuthService);
  const session = auth.session();

  if (!session) return next(request);

  const authenticatedRequest = request.clone({
    setHeaders: { Authorization: `Token ${session.token}` },
  });

  return next(authenticatedRequest).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401 && auth.session() === session) {
          auth.logout();
        }
      },
    }),
  );
};
