import { HttpErrorResponse } from '@angular/common/http';

import { ApiError, ApiErrorType } from '../interfaces/api-error.interface';

const errorMessages: Record<ApiErrorType, string> = {
  validation: 'Bitte überprüfe deine Eingaben.',
  unauthorized: 'Bitte melde dich an.',
  forbidden: 'Du hast keine Berechtigung für diese Aktion.',
  'not-found': 'Die angeforderte Ressource wurde nicht gefunden.',
  network: 'Die Verbindung zum Server konnte nicht hergestellt werden.',
  server: 'Ein Serverfehler ist aufgetreten. Bitte versuche es später erneut.',
  unknown: 'Ein unerwarteter Fehler ist aufgetreten.',
};

export function normalizeApiError(error: HttpErrorResponse): ApiError {
  const type = getErrorType(error.status);
  const body: unknown = error.error;

  const fieldErrors: Record<string, string[]> = Object.create(null);
  let nonFieldErrors: string[] = [];
  let message = errorMessages[type];

  if (type === 'validation' && isRecord(body)) {
    const detail = getMessages(body['detail']);

    if (detail.length > 0) {
      message = detail[0];
    }

    nonFieldErrors = getMessages(body['non_field_errors']);

    for (const [field, value] of Object.entries(body)) {
      if (field === 'detail' || field === 'non_field_errors') continue;

      collectFieldErrors(value, field, fieldErrors);
    }
  }

  return {
    status: error.status,
    type,
    message,
    fieldErrors,
    nonFieldErrors,
  };
}

function getErrorType(status: number): ApiErrorType {
  switch (status) {
    case 0:
      return 'network';
    case 400:
      return 'validation';
    case 401:
      return 'unauthorized';
    case 403:
      return 'forbidden';
    case 404:
      return 'not-found';
    default:
      return status >= 500 && status < 600 ? 'server' : 'unknown';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getMessages(value: unknown): string[] {
  const messages = Array.isArray(value) ? value : [value];

  return messages
    .filter((message): message is string => typeof message === 'string')
    .map((message) => message.trim())
    .filter((message) => message.length > 0);
}

function collectFieldErrors(
  value: unknown,
  path: string,
  fieldErrors: Record<string, string[]>,
): void {
  const messages = getMessages(value);

  if (messages.length > 0) {
    fieldErrors[path] = messages;
  }

  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      if (isRecord(entry) || Array.isArray(entry)) {
        collectFieldErrors(entry, `${path}.${index}`, fieldErrors);
      }
    });

    return;
  }

  if (isRecord(value)) {
    for (const [field, entry] of Object.entries(value)) {
      collectFieldErrors(entry, `${path}.${field}`, fieldErrors);
    }
  }
}
