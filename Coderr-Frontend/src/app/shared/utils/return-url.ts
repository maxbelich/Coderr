const allowedPaths = [
  '/',
  '/offers',
  '/my-profile',
  '/legal-notice',
  '/privacy-policy',
];

const detailRoute = /^\/(offers|business-profile|customer-profile)\/[1-9]\d*$/;

export function getSafeReturnUrl(returnUrl: string | null): string {
  if (!returnUrl) return '/';

  const path = returnUrl.split(/[?#]/, 1)[0];

  if (allowedPaths.includes(path) || detailRoute.test(path)) {
    return returnUrl;
  }

  return '/';
}
