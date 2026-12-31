import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { BusinessProfile } from './pages/business-profile/business-profile';
import { CustomerProfile } from './pages/customer-profile/customer-profile';
import { GuestLogin } from './pages/guest-login/guest-login';
import { Home } from './pages/home/home';
import { LegalNotice } from './pages/legal-notice/legal-notice';
import { Login } from './pages/login/login';
import { NotFound } from './pages/not-found/not-found';
import { OfferDetail } from './pages/offer-detail/offer-detail';
import { OfferList } from './pages/offer-list/offer-list';
import { OwnProfile } from './pages/own-profile/own-profile';
import { PrivacyPolicy } from './pages/privacy-policy/privacy-policy';
import { Registration } from './pages/registration/registration';
import { AuthService } from './shared/services/auth.service';

describe('App routes', () => {
  let harness: RouterTestingHarness;
  let router: Router;
  const isAuthenticated = signal(false);

  beforeEach(async () => {
    isAuthenticated.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { isAuthenticated } },
      ],
    });

    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  it('should render the home page for /', async () => {
    const component = await harness.navigateByUrl('/', Home);

    expect(component).toBeInstanceOf(Home);
  });

  it('should render the login page for /login', async () => {
    const component = await harness.navigateByUrl('/login', Login);

    expect(component).toBeInstanceOf(Login);
  });

  it('should show both guest roles on direct navigation', async () => {
    await harness.navigateByUrl('/guest-login', GuestLogin);
    const buttons = harness.routeNativeElement!.querySelectorAll('button');

    expect(buttons).toHaveLength(2);
    expect(buttons[0].textContent).toContain('Kunde');
    expect(buttons[1].textContent).toContain('Anbieter');
  });

  it.each(['/login', '/registration', '/guest-login'])(
    'should redirect authenticated users from %s to the home page',
    async path => {
      isAuthenticated.set(true);

      await harness.navigateByUrl(path, Home);

      expect(router.url).toBe('/');
    },
  );

  it('should send authenticated users directly to a safe return target', async () => {
    isAuthenticated.set(true);
    const target = '/offers/42?tab=details#reviews';

    await harness.navigateByUrl('/login?returnUrl=' + encodeURIComponent(target), OfferDetail);

    expect(router.url).toBe(target);
  });

  it('should avoid a redirect loop when the return target is another guest page', async () => {
    isAuthenticated.set(true);

    await harness.navigateByUrl('/guest-login?returnUrl=%2Flogin', Home);

    expect(router.url).toBe('/');
  });

  it('should keep the return target when opening and leaving guest login', async () => {
    const returnUrl = '/offers/42?tab=details#reviews';
    await harness.navigateByUrl('/login?returnUrl=' + encodeURIComponent(returnUrl), Login);

    async function follow(selector: string, path: string) {
      const element = harness.routeNativeElement!.querySelector<HTMLElement>(selector)!;
      const finished = firstValueFrom(router.events.pipe(
        filter(event => event instanceof NavigationEnd),
      ));
      element.click();
      await finished;
      harness.detectChanges();

      expect(router.url.split('?')[0]).toBe(path);
      expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe(returnUrl);
    }

    await follow('button[type="button"]', '/guest-login');
    await follow('a[href^="/login"]', '/login');
  });

  it('should render the registration page for /registration', async () => {
    const component = await harness.navigateByUrl(
      '/registration',
      Registration
    );

    expect(component).toBeInstanceOf(Registration);
  });

  it('should render the offer list for /offers', async () => {
    const component = await harness.navigateByUrl('/offers', OfferList);

    expect(component).toBeInstanceOf(OfferList);
  });

  it.each([
    '/offers/42?tab=details#reviews',
    '/business-profile/42',
    '/customer-profile/42',
    '/my-profile',
  ])('should redirect anonymous visitors from %s to login with the full target', async target => {
    await harness.navigateByUrl(target, Login);

    expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe(target);
  });

  it('should render the offer detail page for /offers/:id', async () => {
    isAuthenticated.set(true);
    const component = await harness.navigateByUrl(
      '/offers/42',
      OfferDetail
    );

    expect(component).toBeInstanceOf(OfferDetail);
  });

  it('should render the business profile for /business-profile/:id', async () => {
    isAuthenticated.set(true);
    const component = await harness.navigateByUrl(
      '/business-profile/42',
      BusinessProfile
    );

    expect(component).toBeInstanceOf(BusinessProfile);
  });

  it('should render the customer profile for /customer-profile/:id', async () => {
    isAuthenticated.set(true);
    const component = await harness.navigateByUrl(
      '/customer-profile/42',
      CustomerProfile
    );

    expect(component).toBeInstanceOf(CustomerProfile);
  });

  it('should render the own profile for /my-profile', async () => {
    isAuthenticated.set(true);
    const component = await harness.navigateByUrl(
      '/my-profile',
      OwnProfile
    );

    expect(component).toBeInstanceOf(OwnProfile);
  });

  it('should render the legal notice for /legal-notice', async () => {
    const component = await harness.navigateByUrl(
      '/legal-notice',
      LegalNotice
    );

    expect(component).toBeInstanceOf(LegalNotice);
  });

  it('should render the privacy policy for /privacy-policy', async () => {
    const component = await harness.navigateByUrl(
      '/privacy-policy',
      PrivacyPolicy
    );

    expect(component).toBeInstanceOf(PrivacyPolicy);
  });

  it('should render the not found page for unknown routes', async () => {
    const component = await harness.navigateByUrl(
      '/unknown-page',
      NotFound
    );

    expect(component).toBeInstanceOf(NotFound);
    expect(router.url).toBe('/unknown-page');
  });
});
