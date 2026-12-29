import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { routes } from '../../app.routes';
import { ThemeService } from '../../shared/services/theme.service';
import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;
  let router: Router;
  let host: HTMLElement;

  const themeService = {
    toggleTheme: vi.fn(),
  };

  beforeEach(async () => {
    themeService.toggleTheme.mockClear();

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter(routes),
        {
          provide: ThemeService,
          useValue: themeService,
        },
      ],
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
    const links = Array.from(host.querySelectorAll('nav a'));

    const navigationLinks = links.map(link => ({
      text: link.textContent?.trim(),
      href: link.getAttribute('href'),
    }));

    expect(navigationLinks).toEqual([
      { text: 'Angebote entdecken', href: '/offers' },
      { text: 'Anmelden', href: '/login' },
      { text: 'Registrieren', href: '/registration' },
    ]);
  });

  it('should provide an accessible link to the home page', () => {
    const brand = host.querySelector('a[href="/"]');

    expect(brand?.getAttribute('aria-label')).toBe('Coderr – Startseite');
  });

  it('should provide an accessible theme toggle button', () => {
    const button = host.querySelector('.theme-toggle');

    expect(button?.getAttribute('type')).toBe('button');
    expect(button?.getAttribute('aria-label')).toBe('Farbschema wechseln');
  });

  it('should toggle the theme when the button is clicked', () => {
    const button = host.querySelector<HTMLButtonElement>('.theme-toggle');

    button?.click();

    expect(themeService.toggleTheme).toHaveBeenCalledTimes(1);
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
