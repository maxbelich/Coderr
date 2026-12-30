import { environment } from '../../../environments/environment';

export function getApiUrl(endpoint: string): string {
  const path = endpoint.replace(/^\/+/, '');

  return `${environment.apiUrl}${path}`;
}

export function getMediaUrl(path: string | null | undefined): string | null {
  const value = path?.trim();

  if (!value) return null;

  if (/^https?:\/\//i.test(value)) return value;

  const mediaPath = value.replace(/^\/+/, '').replace(/^media\/+/, '');

  return `${environment.mediaUrl}${mediaPath}`;
}
