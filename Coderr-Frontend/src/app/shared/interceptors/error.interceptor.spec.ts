import {
  HttpClient,
  HttpRequest,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, throwError } from 'rxjs';
import { vi } from 'vitest';

import { ToastService } from '../services/toast.service';
import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  const url = '/api/test/';

  const toastService = {
    error: vi.fn(),
  };

  beforeEach(() => {
    toastService.error.mockClear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: ToastService, useValue: toastService },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should pass successful responses through unchanged', async () => {
    const data = { message: 'Success' };

    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    request.flush(data);

    expect(await response).toEqual(data);
  });

  it('should normalize validation errors', async () => {
    const response = firstValueFrom(http.post(url, {}));

    const request = httpTesting.expectOne(url);

    request.flush(
      {
        email: ['This field is required.'],
      },
      { status: 400, statusText: 'Bad Request' },
    );

    await expect(response).rejects.toMatchObject({
      status: 400,
      type: 'validation',
      message: 'Bitte überprüfe deine Eingaben.',
      fieldErrors: {
        email: ['This field is required.'],
      },
      nonFieldErrors: [],
    });
  });

  it('should normalize non-field errors', async () => {
    const response = firstValueFrom(http.post(url, {}));

    const request = httpTesting.expectOne(url);

    request.flush(
      {
        non_field_errors: ['Invalid combination of values.'],
      },
      { status: 400, statusText: 'Bad Request' },
    );

    await expect(response).rejects.toMatchObject({
      status: 400,
      type: 'validation',
      nonFieldErrors: ['Invalid combination of values.'],
    });
  });

  it('should preserve validation detail messages', async () => {
    const response = firstValueFrom(http.post(url, {}));

    const request = httpTesting.expectOne(url);

    request.flush(
      {
        detail: 'Invalid credentials.',
      },
      { status: 400, statusText: 'Bad Request' },
    );

    await expect(response).rejects.toMatchObject({
      status: 400,
      type: 'validation',
      message: 'Invalid credentials.',
    });
  });

  it('should normalize unauthorized errors', async () => {
    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    request.flush(
      { detail: 'Authentication credentials were not provided.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    await expect(response).rejects.toMatchObject({
      status: 401,
      type: 'unauthorized',
    });
  });

  it('should normalize forbidden errors', async () => {
    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    request.flush(
      { detail: 'Permission denied.' },
      { status: 403, statusText: 'Forbidden' },
    );

    await expect(response).rejects.toMatchObject({
      status: 403,
      type: 'forbidden',
    });
  });

  it('should normalize not-found errors', async () => {
    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    request.flush(
      { detail: 'Not found.' },
      { status: 404, statusText: 'Not Found' },
    );

    await expect(response).rejects.toMatchObject({
      status: 404,
      type: 'not-found',
    });
  });

  it('should normalize server errors', async () => {
    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    request.flush(
      { detail: 'Internal database error.' },
      { status: 500, statusText: 'Internal Server Error' },
    );

    await expect(response).rejects.toMatchObject({
      status: 500,
      type: 'server',
      message: 'Ein Serverfehler ist aufgetreten. Bitte versuche es später erneut.',
    });
  });

  it('should normalize network errors', async () => {
    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    request.error(new ProgressEvent('error'));

    await expect(response).rejects.toMatchObject({
      status: 0,
      type: 'network',
      message: 'Die Verbindung zum Server konnte nicht hergestellt werden.',
    });
  });

  it('should normalize unknown HTTP errors', async () => {
    const response = firstValueFrom(http.get(url));

    const request = httpTesting.expectOne(url);

    request.flush(
      { detail: 'Unexpected error.' },
      { status: 418, statusText: "I'm a teapot" },
    );

    await expect(response).rejects.toMatchObject({
      status: 418,
      type: 'unknown',
    });
  });

  it('should pass non-HTTP errors through unchanged', async () => {
    const error = new Error('Unexpected application error');
    const request = new HttpRequest('GET', url);

    const response = TestBed.runInInjectionContext(() =>
      firstValueFrom(errorInterceptor(request, () => throwError(() => error))),
    );

    await expect(response).rejects.toBe(error);
  });

  describe('toast notifications', () => {
    it('should not show a toast for successful responses', async () => {
      const response = firstValueFrom(http.get(url));

      httpTesting.expectOne(url).flush({ message: 'Success' });

      await response;

      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should not show a toast for validation errors', async () => {
      const response = firstValueFrom(http.post(url, {}));

      httpTesting.expectOne(url).flush(
        { email: ['This field is required.'] },
        { status: 400, statusText: 'Bad Request' },
      );

      await expect(response).rejects.toMatchObject({
        type: 'validation',
      });

      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should not show a toast for invalid login credentials', async () => {
      const response = firstValueFrom(http.post('/api/login/', {}));

      httpTesting.expectOne('/api/login/').flush(
        { detail: ['Invalid credentials.'] },
        { status: 400, statusText: 'Bad Request' },
      );

      await expect(response).rejects.toMatchObject({
        type: 'validation',
        message: 'Invalid credentials.',
      });

      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should not show a toast for unauthorized errors', async () => {
      const response = firstValueFrom(http.get(url));

      httpTesting.expectOne(url).flush(
        { detail: 'Unauthorized.' },
        { status: 401, statusText: 'Unauthorized' },
      );

      await expect(response).rejects.toMatchObject({
        type: 'unauthorized',
      });

      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should not show a toast for not-found errors', async () => {
      const response = firstValueFrom(http.get(url));

      httpTesting.expectOne(url).flush(
        { detail: 'Not found.' },
        { status: 404, statusText: 'Not Found' },
      );

      await expect(response).rejects.toMatchObject({
        type: 'not-found',
      });

      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should show one toast for forbidden errors', async () => {
      const response = firstValueFrom(http.get(url));

      httpTesting.expectOne(url).flush(
        { detail: 'Permission denied.' },
        { status: 403, statusText: 'Forbidden' },
      );

      await expect(response).rejects.toMatchObject({
        type: 'forbidden',
      });

      expect(toastService.error).toHaveBeenCalledOnce();
      expect(toastService.error).toHaveBeenCalledWith(
        'Du hast keine Berechtigung für diese Aktion.',
      );
    });

    it('should show one toast for server errors', async () => {
      const response = firstValueFrom(http.get(url));

      httpTesting.expectOne(url).flush(
        { detail: 'Internal database error.' },
        { status: 500, statusText: 'Internal Server Error' },
      );

      await expect(response).rejects.toMatchObject({
        type: 'server',
      });

      expect(toastService.error).toHaveBeenCalledOnce();
      expect(toastService.error).toHaveBeenCalledWith(
        'Ein Serverfehler ist aufgetreten. Bitte versuche es später erneut.',
      );
    });

    it('should show one toast for network errors', async () => {
      const response = firstValueFrom(http.get(url));

      httpTesting.expectOne(url).error(new ProgressEvent('error'));

      await expect(response).rejects.toMatchObject({
        type: 'network',
      });

      expect(toastService.error).toHaveBeenCalledOnce();
      expect(toastService.error).toHaveBeenCalledWith(
        'Die Verbindung zum Server konnte nicht hergestellt werden.',
      );
    });

    it('should show one toast for unknown HTTP errors', async () => {
      const response = firstValueFrom(http.get(url));

      httpTesting.expectOne(url).flush(
        { detail: 'Unexpected error.' },
        { status: 418, statusText: "I'm a teapot" },
      );

      await expect(response).rejects.toMatchObject({
        type: 'unknown',
      });

      expect(toastService.error).toHaveBeenCalledOnce();
      expect(toastService.error).toHaveBeenCalledWith(
        'Ein unerwarteter Fehler ist aufgetreten.',
      );
    });

    it('should not show a toast for non-HTTP errors', async () => {
      const error = new Error('Unexpected application error');
      const request = new HttpRequest('GET', url);

      const response = TestBed.runInInjectionContext(() =>
        firstValueFrom(errorInterceptor(request, () => throwError(() => error))),
      );

      await expect(response).rejects.toBe(error);

      expect(toastService.error).not.toHaveBeenCalled();
    });
  });
});
