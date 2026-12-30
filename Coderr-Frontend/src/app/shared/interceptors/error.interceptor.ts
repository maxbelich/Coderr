import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { ApiErrorType } from '../interfaces/api-error.interface';
import { ToastService } from '../services/toast.service';
import { normalizeApiError } from '../utils/api-error';

const toastErrorTypes: readonly ApiErrorType[] = [
  'forbidden',
  'network',
  'server',
  'unknown',
];

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const toastService = inject(ToastService);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      const apiError = normalizeApiError(error);

      if (toastErrorTypes.includes(apiError.type)) {
        toastService.error(apiError.message);
      }

      return throwError(() => apiError);
    }),
  );
};
