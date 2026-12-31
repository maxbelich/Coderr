import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet } from '@angular/router';

import { App } from './app';
import { routes } from './app.routes';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { Toast } from './shared/components/toast/toast';
import { AuthService } from './shared/services/auth.service';
import { CurrentUserService } from './shared/services/current-user.service';
import { ToastService } from './shared/services/toast.service';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let component: App;
  const isAuthenticated = signal(false);

  beforeEach(async () => {
    isAuthenticated.set(false);
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        {
          provide: CurrentUserService,
          useValue: {
            profile: signal(null),
            loading: signal(true),
            isBusiness: signal(false),
          },
        },
        {
          provide: AuthService,
          useValue: { isAuthenticated, logout: () => isAuthenticated.set(false) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should render the header', () => {
    const header = fixture.debugElement.query(By.directive(Header));

    expect(header).not.toBeNull();
  });

  it('should render the footer', () => {
    const footer = fixture.debugElement.query(By.directive(Footer));

    expect(footer).not.toBeNull();
  });

  it('should render the router outlet inside main', () => {
    const main = fixture.debugElement.query(By.css('main'));

    expect(main).not.toBeNull();

    const routerOutlet = main.query(By.directive(RouterOutlet));

    expect(routerOutlet).not.toBeNull();
  });

  it('should render the layout in the correct order', () => {
    const host = fixture.nativeElement as HTMLElement;
    const elements = Array.from(host.children);

    const elementNames = elements.map(element => element.localName);

    expect(elementNames).toEqual([
      'app-header',
      'main',
      'app-footer',
      'app-toast',
    ]);
  });

  it('should return home on explicit logout without redirecting to login', async () => {
    const router = TestBed.inject(Router);
    const toasts = TestBed.inject(ToastService);
    const host = fixture.nativeElement as HTMLElement;
    isAuthenticated.set(true);
    await router.navigateByUrl('/my-profile');
    await fixture.whenStable();
    expect(router.url).toBe('/my-profile');
    toasts.success('Profil gespeichert');
    toasts.error('Profilfehler');

    host.querySelector<HTMLButtonElement>('.logout')!.click();
    await fixture.whenStable();

    expect(isAuthenticated()).toBe(false);
    expect(toasts.currentToast()).toBeNull();
    expect(router.url).toBe('/');
    expect(router.lastSuccessfulNavigation()?.extras.replaceUrl).toBe(true);
    expect(host.querySelector('app-profile-menu')).toBeNull();
    expect(host.querySelector('a[href="/login"]')).not.toBeNull();
    expect(document.activeElement).toBe(host.querySelector('.header-brand'));
  });

  it('should leave a protected page when the session expires and preserve the target', async () => {
    const router = TestBed.inject(Router);
    const target = '/offers/42?tab=details#reviews';
    isAuthenticated.set(true);
    await router.navigateByUrl(target);
    expect(router.url).toBe(target);

    isAuthenticated.set(false);
    await fixture.whenStable();

    expect(router.url).toBe(router.serializeUrl(
      router.createUrlTree(['/login'], { queryParams: { returnUrl: target } }),
    ));
    expect(router.lastSuccessfulNavigation()?.extras.replaceUrl).toBe(true);
  });

  it('should stay on a public page when the session expires', async () => {
    const router = TestBed.inject(Router);
    isAuthenticated.set(true);
    await router.navigateByUrl('/offers');

    isAuthenticated.set(false);
    await fixture.whenStable();

    expect(router.url).toBe('/offers');
  });

  it('should let an ongoing navigation to a public page finish after session loss', async () => {
    const router = TestBed.inject(Router);
    isAuthenticated.set(true);
    await router.navigateByUrl('/my-profile');

    const navigation = router.navigateByUrl('/');
    isAuthenticated.set(false);
    expect(await navigation).toBe(true);
    await fixture.whenStable();

    expect(router.url).toBe('/');
  });

  it('should keep the global toast and its message across route changes', async () => {
    const router = TestBed.inject(Router);
    const service = TestBed.inject(ToastService);
    const host = fixture.nativeElement as HTMLElement;

    await router.navigateByUrl('/');
    service.error('Speichern fehlgeschlagen.');
    await fixture.whenStable();

    const toast = host.querySelector('app-toast');
    expect(toast?.querySelector('[role="alert"]')?.textContent).toContain(
      'Speichern fehlgeschlagen.',
    );

    expect(await router.navigateByUrl('/login')).toBe(true);
    await fixture.whenStable();

    expect(fixture.debugElement.queryAll(By.directive(Toast))).toHaveLength(1);
    expect(host.querySelector('app-toast')).toBe(toast);
    expect(toast?.querySelector('[role="alert"]')?.textContent).toContain(
      'Speichern fehlgeschlagen.',
    );
  });
});
