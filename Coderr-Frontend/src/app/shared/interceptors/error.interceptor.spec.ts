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

import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  const url = '/api/test/';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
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
});
