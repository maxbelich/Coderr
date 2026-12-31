import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { routes } from '../../app.routes';
import { AuthService } from '../../shared/services/auth.service';
import { CurrentUserService } from '../../shared/services/current-user.service';
import { ThemeService } from '../../shared/services/theme.service';
import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;
  let router: Router;
  let host: HTMLElement;
  let viewport: EventTarget;

  const isAuthenticated = signal(false);
  const user = {
    profile: signal({ first_name: 'Kim', last_name: 'Test', username: 'kim', file: null }),
    role: signal('customer'),
    isBusiness: () => user.role() === 'business',
    loading: signal(false),
    error: signal(false),
    reload: vi.fn(),
  };
  const themeService = {
    toggleTheme: vi.fn(),
  };

  beforeEach(async () => {
    isAuthenticated.set(false);
    user.role.set('customer');
    user.loading.set(false);
    user.error.set(false);
    user.reload.mockClear();
    themeService.toggleTheme.mockClear();

    viewport = new EventTarget();

    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue(
        Object.assign(viewport, {
          matches: false,
        }),
      ),
    );

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter(routes),
        { provide: CurrentUserService, useValue: user },
        { provide: AuthService, useValue: { isAuthenticated } },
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

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  async function changeViewport(isMobile: boolean): Promise<void> {
    const event = Object.assign(new Event('change'), {
      matches: isMobile,
    });

    viewport.dispatchEvent(event);

    await fixture.whenStable();
  }

  function getMenuToggle(): HTMLButtonElement {
    return host.querySelector<HTMLButtonElement>('.menu-toggle')!;
  }

  function getNavigation(): HTMLElement {
    return host.querySelector<HTMLElement>('#main-navigation')!;
  }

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

    isAuthenticated.set(true);
    await router.navigateByUrl('/offers/42');
    await fixture.whenStable();

    expect(offersLink?.classList.contains('active')).toBe(true);
  });

  it('should replace visitor links and show actions for the current role', async () => {
    isAuthenticated.set(true);
    await fixture.whenStable();

    expect(host.querySelector('a[href="/login"], a[href="/registration"]')).toBeNull();
    const dialog = host.querySelector('dialog')!;
    expect(dialog.textContent).toContain('Kim Test');
    expect(dialog.textContent).toContain('Kunde');
    expect(dialog.textContent).not.toContain('Angebot erstellen');

    user.role.set('business');
    await fixture.whenStable();
    expect(dialog.textContent).toContain('Angebot erstellen');

    isAuthenticated.set(false);
    await fixture.whenStable();
    expect(host.querySelector('dialog')).toBeNull();
    expect(host.textContent).not.toContain('Kim Test');
  });

  it('should keep the account menu available while loading and allow retry', async () => {
    isAuthenticated.set(true);
    user.loading.set(true);
    await fixture.whenStable();

    const dialog = host.querySelector('dialog')!;
    expect(dialog.textContent).toContain('Profil wird geladen');
    expect(host.querySelector('a[href="/login"]')).toBeNull();

    user.loading.set(false);
    user.error.set(true);
    await fixture.whenStable();
    dialog.querySelector<HTMLButtonElement>('.retry')!.click();
    expect(user.reload).toHaveBeenCalledOnce();
  });

  it('should expose offers and profile in one mobile account menu', async () => {
    isAuthenticated.set(true);
    await changeViewport(true);

    expect(host.querySelectorAll('app-profile-menu')).toHaveLength(1);
    expect(host.querySelector('dialog a[href="/offers"]')).not.toBeNull();
    expect(host.querySelector('dialog a[href="/my-profile"]')).not.toBeNull();
    expect(host.querySelector('.menu-toggle')).toBeNull();
  });

  it('should hide the menu toggle on desktop', () => {
    expect(host.querySelector('.menu-toggle')).toBeNull();
  });

  it('should render a closed menu on mobile', async () => {
    await changeViewport(true);

    const button = getMenuToggle();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe('main-navigation');
    expect(button.getAttribute('aria-label')).toBe('Menü öffnen');
    expect(getNavigation().classList.contains('open')).toBe(false);
  });

  it('should open and close the mobile menu', async () => {
    await changeViewport(true);

    const button = getMenuToggle();

    button.click();
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Menü schließen');
    expect(getNavigation().classList.contains('open')).toBe(true);

    button.click();
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(getNavigation().classList.contains('open')).toBe(false);
  });

  it('should close the menu and restore focus on Escape', async () => {
    await changeViewport(true);

    const button = getMenuToggle();

    button.click();
    await fixture.whenStable();

    const loginLink = host.querySelector<HTMLAnchorElement>('a[href="/login"]');

    loginLink?.focus();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('should keep focus unchanged when Escape is pressed with a closed menu', async () => {
    await changeViewport(true);

    const brand = host.querySelector<HTMLAnchorElement>('.header-brand');

    brand?.focus();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(document.activeElement).toBe(brand);
  });

  it('should close the menu after navigation', async () => {
    await changeViewport(true);

    getMenuToggle().click();
    await fixture.whenStable();

    await router.navigateByUrl('/login');
    await fixture.whenStable();

    expect(getMenuToggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should close the menu after navigating to the current route', async () => {
    await router.navigateByUrl('/offers');
    await changeViewport(true);

    getMenuToggle().click();
    await fixture.whenStable();

    await router.navigateByUrl('/offers');
    await fixture.whenStable();

    expect(getMenuToggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should reset the menu when returning to mobile', async () => {
    await changeViewport(true);

    getMenuToggle().click();
    await fixture.whenStable();

    await changeViewport(false);

    expect(host.querySelector('.menu-toggle')).toBeNull();

    await changeViewport(true);

    expect(getMenuToggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should render exactly one theme toggle on mobile', async () => {
    await changeViewport(true);

    expect(host.querySelectorAll('.theme-toggle')).toHaveLength(1);

    const button = host.querySelector<HTMLButtonElement>('.theme-toggle');

    button?.click();

    expect(themeService.toggleTheme).toHaveBeenCalledTimes(1);
  });
});
