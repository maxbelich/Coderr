import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { environment } from '../../../environments/environment';
import { getApiUrl, getMediaUrl } from './url';

describe('URL utilities', () => {
  const originalEnvironment = { ...environment };

  beforeEach(() => {
    Object.assign(environment, {
      apiUrl: 'http://127.0.0.1:8000/api/',
      mediaUrl: 'http://127.0.0.1:8000/media/',
    });
  });

  afterEach(() => {
    Object.assign(environment, originalEnvironment);
  });

  describe('getApiUrl', () => {
    it('should build an API URL', () => {
      expect(getApiUrl('offers/')).toBe('http://127.0.0.1:8000/api/offers/');
    });

    it('should remove leading slashes', () => {
      expect(getApiUrl('/orders/')).toBe('http://127.0.0.1:8000/api/orders/');
    });

    it('should remove multiple leading slashes', () => {
      expect(getApiUrl('///reviews/')).toBe('http://127.0.0.1:8000/api/reviews/');
    });

    it('should support nested endpoints', () => {
      expect(getApiUrl('offers/42/')).toBe('http://127.0.0.1:8000/api/offers/42/');
    });

    it('should preserve query parameters', () => {
      expect(getApiUrl('offers/?page=2')).toBe('http://127.0.0.1:8000/api/offers/?page=2');
    });

    it('should return the API base URL for an empty endpoint', () => {
      expect(getApiUrl('')).toBe('http://127.0.0.1:8000/api/');
    });

    it('should support relative production API URLs', () => {
      Object.assign(environment, {
        apiUrl: '/api/',
      });

      expect(getApiUrl('base-info/')).toBe('/api/base-info/');
    });
  });

  describe('getMediaUrl', () => {
    it('should build a media URL', () => {
      expect(getMediaUrl('profiles/max.jpg')).toBe(
        'http://127.0.0.1:8000/media/profiles/max.jpg',
      );
    });

    it('should remove leading slashes', () => {
      expect(getMediaUrl('/offers/image.jpg')).toBe(
        'http://127.0.0.1:8000/media/offers/image.jpg',
      );
    });

    it('should avoid a duplicated media prefix', () => {
      expect(getMediaUrl('/media/profiles/max.jpg')).toBe(
        'http://127.0.0.1:8000/media/profiles/max.jpg',
      );
    });

    it('should handle a media prefix without a leading slash', () => {
      expect(getMediaUrl('media/image.jpg')).toBe(
        'http://127.0.0.1:8000/media/image.jpg',
      );
    });

    it('should preserve absolute HTTP URLs', () => {
      const url = 'http://127.0.0.1:8000/media/image.jpg';

      expect(getMediaUrl(url)).toBe(url);
    });

    it('should preserve absolute HTTPS URLs', () => {
      const url = 'https://example.com/images/profile.jpg';

      expect(getMediaUrl(url)).toBe(url);
    });

    it('should trim surrounding whitespace', () => {
      expect(getMediaUrl('  profiles/max.jpg  ')).toBe(
        'http://127.0.0.1:8000/media/profiles/max.jpg',
      );
    });

    it('should return null for a null value', () => {
      expect(getMediaUrl(null)).toBeNull();
    });

    it('should return null for an undefined value', () => {
      expect(getMediaUrl(undefined)).toBeNull();
    });

    it('should return null for an empty string', () => {
      expect(getMediaUrl('')).toBeNull();
    });

    it('should return null for whitespace only', () => {
      expect(getMediaUrl('   ')).toBeNull();
    });

    it('should support relative production media URLs', () => {
      Object.assign(environment, {
        mediaUrl: '/media/',
      });

      expect(getMediaUrl('/media/profiles/max.jpg')).toBe('/media/profiles/max.jpg');
    });
  });
});
