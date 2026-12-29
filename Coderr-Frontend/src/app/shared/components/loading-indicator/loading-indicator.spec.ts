import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingIndicator } from './loading-indicator';

describe('LoadingIndicator', () => {
  let fixture: ComponentFixture<LoadingIndicator>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingIndicator],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingIndicator);

    await fixture.whenStable();

    host = fixture.nativeElement as HTMLElement;
  });

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the default loading label', () => {
    expect(host.textContent?.trim()).toBe('Wird geladen …');
  });

  it('should display a custom loading label', async () => {
    fixture.componentRef.setInput('label', 'Angebote werden geladen …');

    await fixture.whenStable();

    expect(host.textContent?.trim()).toBe('Angebote werden geladen …');
  });

  it('should update the loading label dynamically', async () => {
    fixture.componentRef.setInput('label', 'Profil wird geladen …');

    await fixture.whenStable();

    fixture.componentRef.setInput('label', 'Profil wird gespeichert …');

    await fixture.whenStable();

    expect(host.textContent?.trim()).toBe('Profil wird gespeichert …');
  });

  it('should expose the loading indicator as a status', () => {
    expect(host.querySelector('[role="status"]')).not.toBeNull();
  });

  it('should render a spinner', () => {
    expect(host.querySelector('.spinner')).not.toBeNull();
  });

  it('should hide the decorative spinner from assistive technology', () => {
    const spinner = host.querySelector('.spinner');

    expect(spinner?.getAttribute('aria-hidden')).toBe('true');
  });
});
