import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';

import { App } from './app';
import { routes } from './app.routes';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';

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
    ]);
  });
});