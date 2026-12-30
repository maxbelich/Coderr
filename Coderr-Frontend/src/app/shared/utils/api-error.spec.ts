import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';

import { normalizeApiError } from './api-error';

describe('normalizeApiError', () => {
  function createError(status: number, error: unknown = null): HttpErrorResponse {
    return new HttpErrorResponse({
      status,
      error,
    });
  }

  describe('validation errors', () => {
    it('should normalize field errors', () => {
      const error = createError(400, {
        email: ['This field is required.'],
      });

      const result = normalizeApiError(error);

      expect(result.status).toBe(400);
      expect(result.type).toBe('validation');
      expect(result.message).toBe('Bitte überprüfe deine Eingaben.');
      expect(result.fieldErrors).toEqual({
        email: ['This field is required.'],
      });
      expect(result.nonFieldErrors).toEqual([]);
    });

    it('should preserve multiple messages for one field', () => {
      const error = createError(400, {
        password: ['Password is too short.', 'Password is too common.'],
      });

      const result = normalizeApiError(error);

      expect(result.fieldErrors['password']).toEqual([
        'Password is too short.',
        'Password is too common.',
      ]);
    });

    it('should normalize a single string as a field error', () => {
      const error = createError(400, {
        repeated_password: 'Passwords do not match.',
      });

      const result = normalizeApiError(error);

      expect(result.fieldErrors['repeated_password']).toEqual([
        'Passwords do not match.',
      ]);
    });

    it('should preserve errors for multiple fields', () => {
      const error = createError(400, {
        username: ['This username already exists.'],
        email: ['This email already exists.'],
      });

      const result = normalizeApiError(error);

      expect(result.fieldErrors).toEqual({
        username: ['This username already exists.'],
        email: ['This email already exists.'],
      });
    });

    it('should normalize non-field errors', () => {
      const error = createError(400, {
        non_field_errors: ['Invalid combination of values.'],
      });

      const result = normalizeApiError(error);

      expect(result.nonFieldErrors).toEqual(['Invalid combination of values.']);
      expect(result.fieldErrors).toEqual({});
    });

    it('should normalize a single non-field error', () => {
      const error = createError(400, {
        non_field_errors: 'Invalid input.',
      });

      const result = normalizeApiError(error);

      expect(result.nonFieldErrors).toEqual(['Invalid input.']);
    });

    it('should use the detail message for validation errors', () => {
      const error = createError(400, {
        detail: 'Invalid credentials.',
      });

      const result = normalizeApiError(error);

      expect(result.message).toBe('Invalid credentials.');
      expect(result.fieldErrors).toEqual({});
    });

    it('should support detail messages as an array', () => {
      const error = createError(400, {
        detail: ['Invalid credentials.'],
      });

      const result = normalizeApiError(error);

      expect(result.message).toBe('Invalid credentials.');
    });

    it('should normalize nested field errors', () => {
      const error = createError(400, {
        profile: {
          location: ['This field is required.'],
        },
      });

      const result = normalizeApiError(error);

      expect(result.fieldErrors).toEqual({
        'profile.location': ['This field is required.'],
      });
    });

    it('should normalize nested offer detail errors', () => {
      const error = createError(400, {
        details: [
          {
            price: ['A valid number is required.'],
          },
          {
            delivery_time_in_days: ['This field is required.'],
          },
        ],
      });

      const result = normalizeApiError(error);

      expect(result.fieldErrors).toEqual({
        'details.0.price': ['A valid number is required.'],
        'details.1.delivery_time_in_days': ['This field is required.'],
      });
    });

    it('should preserve array indexes when some entries have no errors', () => {
      const error = createError(400, {
        details: [
          {},
          {
            price: ['Invalid price.'],
          },
        ],
      });

      const result = normalizeApiError(error);

      expect(result.fieldErrors).toEqual({
        'details.1.price': ['Invalid price.'],
      });
    });

    it('should remove empty and invalid messages', () => {
      const error = createError(400, {
        email: ['', '  ', null, 42, '  Invalid email.  '],
      });

      const result = normalizeApiError(error);

      expect(result.fieldErrors['email']).toEqual(['Invalid email.']);
    });

    it('should handle an empty validation response', () => {
      const error = createError(400, {});

      const result = normalizeApiError(error);

      expect(result.type).toBe('validation');
      expect(result.message).toBe('Bitte überprüfe deine Eingaben.');
      expect(result.fieldErrors).toEqual({});
      expect(result.nonFieldErrors).toEqual([]);
    });

    it('should handle a null validation response', () => {
      const error = createError(400);

      const result = normalizeApiError(error);

      expect(result.type).toBe('validation');
      expect(result.fieldErrors).toEqual({});
      expect(result.nonFieldErrors).toEqual([]);
    });
  });

  describe('HTTP status errors', () => {
    it('should normalize unauthorized errors', () => {
      const result = normalizeApiError(createError(401));

      expect(result.status).toBe(401);
      expect(result.type).toBe('unauthorized');
      expect(result.message).toBe('Bitte melde dich an.');
    });

    it('should normalize forbidden errors', () => {
      const result = normalizeApiError(createError(403));

      expect(result.status).toBe(403);
      expect(result.type).toBe('forbidden');
      expect(result.message).toBe(
        'Du hast keine Berechtigung für diese Aktion.',
      );
    });

    it('should normalize not-found errors', () => {
      const result = normalizeApiError(createError(404));

      expect(result.status).toBe(404);
      expect(result.type).toBe('not-found');
      expect(result.message).toBe(
        'Die angeforderte Ressource wurde nicht gefunden.',
      );
    });

    it('should normalize network errors', () => {
      const error = createError(0, new ProgressEvent('error'));

      const result = normalizeApiError(error);

      expect(result.status).toBe(0);
      expect(result.type).toBe('network');
      expect(result.message).toBe(
        'Die Verbindung zum Server konnte nicht hergestellt werden.',
      );
    });

    it('should normalize internal server errors', () => {
      const result = normalizeApiError(createError(500));

      expect(result.status).toBe(500);
      expect(result.type).toBe('server');
      expect(result.message).toBe(
        'Ein Serverfehler ist aufgetreten. Bitte versuche es später erneut.',
      );
    });

    it('should normalize other server errors', () => {
      const result = normalizeApiError(createError(503));

      expect(result.status).toBe(503);
      expect(result.type).toBe('server');
    });

    it('should normalize unknown status codes', () => {
      const result = normalizeApiError(createError(418));

      expect(result.status).toBe(418);
      expect(result.type).toBe('unknown');
      expect(result.message).toBe('Ein unerwarteter Fehler ist aufgetreten.');
    });

    it('should not expose internal server error details', () => {
      const error = createError(500, {
        detail: 'Internal database connection failed.',
      });

      const result = normalizeApiError(error);

      expect(result.message).not.toContain('database');
      expect(result.fieldErrors).toEqual({});
      expect(result.nonFieldErrors).toEqual([]);
    });

    it('should handle an unexpected HTML error response', () => {
      const error = createError(502, '<html>Bad Gateway</html>');

      const result = normalizeApiError(error);

      expect(result.type).toBe('server');
      expect(result.message).not.toContain('<html>');
      expect(result.fieldErrors).toEqual({});
    });
  });
});
