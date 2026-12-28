import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { routes } from '../../app.routes';
import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;
  let router: Router;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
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
      { text: 'Coderr', href: '/' },
      { text: 'Angebote', href: '/offers' },
      { text: 'Anmelden', href: '/login' },
      { text: 'Registrieren', href: '/registration' },
    ]);
  });

  it('should update the active link after navigation', async () => {
    const loginLink = host.querySelector('a[href="/login"]');
    const registrationLink = host.querySelector('a[href="/registration"]');

    await router.navigateByUrl('/login');
    await fixture.whenStable();

    expect(loginLink?.classList.contains('active')).toBe(true);
    expect(loginLink?.getAttribute('aria-current')).toBe('page');

    await router.navigateByUrl('/registration');
    await fixture.whenStable();

    expect(loginLink?.classList.contains('active')).toBe(false);
    expect(loginLink?.getAttribute('aria-current')).toBeNull();

    expect(registrationLink?.classList.contains('active')).toBe(true);
    expect(registrationLink?.getAttribute('aria-current')).toBe('page');
  });

  it('should keep the offers link active on an offer detail page', async () => {
    const offersLink = host.querySelector('a[href="/offers"]');

    await router.navigateByUrl('/offers/42');
    await fixture.whenStable();

    expect(offersLink?.classList.contains('active')).toBe(true);
  });
});