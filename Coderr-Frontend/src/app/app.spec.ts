import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet } from '@angular/router';

import { App } from './app';
import { routes } from './app.routes';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { Toast } from './shared/components/toast/toast';
import { ToastService } from './shared/services/toast.service';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let component: App;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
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
