import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { BusinessProfile } from './pages/business-profile/business-profile';
import { CustomerProfile } from './pages/customer-profile/customer-profile';
import { Home } from './pages/home/home';
import { LegalNotice } from './pages/legal-notice/legal-notice';
import { Login } from './pages/login/login';
import { NotFound } from './pages/not-found/not-found';
import { OfferDetail } from './pages/offer-detail/offer-detail';
import { OfferList } from './pages/offer-list/offer-list';
import { OwnProfile } from './pages/own-profile/own-profile';
import { PrivacyPolicy } from './pages/privacy-policy/privacy-policy';
import { Registration } from './pages/registration/registration';

describe('App routes', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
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

  it('should render the offer detail page for /offers/:id', async () => {
    const component = await harness.navigateByUrl(
      '/offers/42',
      OfferDetail
    );

    expect(component).toBeInstanceOf(OfferDetail);
  });

  it('should render the business profile for /business-profile/:id', async () => {
    const component = await harness.navigateByUrl(
      '/business-profile/42',
      BusinessProfile
    );

    expect(component).toBeInstanceOf(BusinessProfile);
  });

  it('should render the customer profile for /customer-profile/:id', async () => {
    const component = await harness.navigateByUrl(
      '/customer-profile/42',
      CustomerProfile
    );

    expect(component).toBeInstanceOf(CustomerProfile);
  });

  it('should render the own profile for /my-profile', async () => {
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
