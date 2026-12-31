import { getSafeReturnUrl } from './return-url';

describe('getSafeReturnUrl', () => {
  it.each([
    '/?page=2',
    '/offers?search=design#results',
    '/my-profile',
    '/legal-notice',
    '/privacy-policy',
    '/offers/42#reviews',
    '/business-profile/12',
    '/customer-profile/1',
  ])('should preserve the allowed target %s', target => {
    expect(getSafeReturnUrl(target)).toBe(target);
  });

  it.each([
    null,
    '',
    'https://example.org',
    '//example.org',
    '/offers/%2Fexample.org',
    '/offers/0',
    '/offers/42/edit',
    '/login?returnUrl=/login',
    '/registration',
    '/guest-login',
    '/unknown',
  ])('should fall back to the home page for %s', target => {
    expect(getSafeReturnUrl(target)).toBe('/');
  });
});
