import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { routes } from '../../app.routes';
import { Footer } from './footer';

describe('Footer', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;
  let router: Router;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    host = fixture.nativeElement as HTMLElement;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the correct navigation links', () => {
    const links = Array.from(host.querySelectorAll('a'));

    const navigationLinks = links.map(link => ({
      text: link.textContent?.trim(),
      href: link.getAttribute('href'),
    }));

    expect(navigationLinks).toEqual([
      { text: 'Impressum', href: '/legal-notice' },
      { text: 'Datenschutz', href: '/privacy-policy' },
    ]);
  });

  it('should update the active link after navigation', async () => {
    const legalNoticeLink = host.querySelector('a[href="/legal-notice"]');
    const privacyPolicyLink = host.querySelector('a[href="/privacy-policy"]');

    await router.navigateByUrl('/legal-notice');
    await fixture.whenStable();

    expect(legalNoticeLink?.classList.contains('active')).toBe(true);
    expect(legalNoticeLink?.getAttribute('aria-current')).toBe('page');

    await router.navigateByUrl('/privacy-policy');
    await fixture.whenStable();

    expect(legalNoticeLink?.classList.contains('active')).toBe(false);
    expect(legalNoticeLink?.getAttribute('aria-current')).toBeNull();

    expect(privacyPolicyLink?.classList.contains('active')).toBe(true);
    expect(privacyPolicyLink?.getAttribute('aria-current')).toBe('page');
  });
});