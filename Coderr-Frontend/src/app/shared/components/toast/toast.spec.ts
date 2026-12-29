import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ToastService } from '../../services/toast.service';
import { Toast } from './toast';

describe('Toast', () => {
  let fixture: ComponentFixture<Toast>;
  let service: ToastService;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Toast],
    }).compileComponents();

    fixture = TestBed.createComponent(Toast);
    service = TestBed.inject(ToastService);
    host = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();

    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'performance'],
    });
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  function getToast(): HTMLElement {
    return host.querySelector<HTMLElement>('.toast')!;
  }

  function getCloseButton(): HTMLButtonElement {
    return host.querySelector<HTMLButtonElement>('.close-button')!;
  }

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render no toast initially', () => {
    expect(host.querySelector('.toast')).toBeNull();
  });

  it('should provide persistent live regions', () => {
    expect(host.querySelector('[role="status"]')).toBeTruthy();
    expect(host.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('should display a success message as a status', () => {
    service.success('Profil gespeichert.');
    fixture.detectChanges();

    const status = host.querySelector('[role="status"]');

    expect(status?.textContent).toContain('Profil gespeichert.');
    expect(getToast().getAttribute('data-type')).toBe('success');
  });

  it('should display an error message as an alert', () => {
    service.error('Speichern fehlgeschlagen.');
    fixture.detectChanges();

    const alert = host.querySelector('[role="alert"]');

    expect(alert?.textContent).toContain('Speichern fehlgeschlagen.');
    expect(getToast().getAttribute('data-type')).toBe('error');
  });

  it('should provide an accessible close button', () => {
    service.success('Profil gespeichert.');
    fixture.detectChanges();

    const button = getCloseButton();

    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Meldung schließen');
  });

  it('should dismiss a toast manually', () => {
    service.success('Profil gespeichert.');
    fixture.detectChanges();

    getCloseButton().click();
    fixture.detectChanges();

    expect(service.currentToast()).toBeNull();
    expect(host.querySelector('.toast')).toBeNull();
  });

  it('should dismiss a success message after three seconds', () => {
    service.success('Profil gespeichert.');
    fixture.detectChanges();

    vi.advanceTimersByTime(2999);
    fixture.detectChanges();

    expect(getToast()).toBeTruthy();

    vi.advanceTimersByTime(1);
    fixture.detectChanges();

    expect(host.querySelector('.toast')).toBeNull();
  });

  it('should dismiss errors after three seconds', () => {
    service.error('Speichern fehlgeschlagen.');
    fixture.detectChanges();

    vi.advanceTimersByTime(2999);
    fixture.detectChanges();

    expect(getToast().textContent).toContain('Speichern fehlgeschlagen.');

    vi.advanceTimersByTime(1);
    fixture.detectChanges();

    expect(service.currentToast()).toBeNull();
  });

  it('should pause automatic dismissal while hovered', () => {
    service.success('Profil gespeichert.');
    fixture.detectChanges();

    getToast().dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    vi.advanceTimersByTime(10000);
    fixture.detectChanges();

    expect(getToast()).toBeTruthy();

    getToast().dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(host.querySelector('.toast')).toBeNull();
  });

  it('should pause automatic dismissal while focused', () => {
    service.success('Profil gespeichert.');
    fixture.detectChanges();

    getCloseButton().focus();
    fixture.detectChanges();

    vi.advanceTimersByTime(10000);
    fixture.detectChanges();

    expect(getToast()).toBeTruthy();

    getCloseButton().blur();
    fixture.detectChanges();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(host.querySelector('.toast')).toBeNull();
  });

  it('should show the next message after dismissal', () => {
    service.success('Erste Meldung.');
    service.error('Zweite Meldung.');
    fixture.detectChanges();

    expect(getToast().textContent).toContain('Erste Meldung.');

    getCloseButton().click();
    fixture.detectChanges();

    expect(getToast().textContent).toContain('Zweite Meldung.');
    expect(getToast().getAttribute('data-type')).toBe('error');
  });

  it('should give the next success message its own timer', () => {
    service.success('Erste Meldung.');
    service.success('Zweite Meldung.');
    fixture.detectChanges();

    vi.advanceTimersByTime(2000);

    getCloseButton().click();
    fixture.detectChanges();

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(getToast().textContent).toContain('Zweite Meldung.');

    vi.advanceTimersByTime(2000);
    fixture.detectChanges();

    expect(host.querySelector('.toast')).toBeNull();
  });

  it('should cancel the timer when the component is destroyed', () => {
    service.success('Profil gespeichert.');
    fixture.detectChanges();

    fixture.destroy();

    vi.advanceTimersByTime(3000);

    expect(service.currentToast()?.message).toBe('Profil gespeichert.');
  });

  it('keeps the next success paused while the close button still has focus', () => {
    service.success('A');
    service.success('B');
    fixture.detectChanges();

    getCloseButton().focus();
    fixture.detectChanges();

    getCloseButton().click();
    fixture.detectChanges();

    expect(document.activeElement).toBe(getCloseButton());

    vi.advanceTimersByTime(6000);
    fixture.detectChanges();

    expect(service.currentToast()?.message).toBe('B');

    getCloseButton().blur();
    fixture.detectChanges();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(service.currentToast()).toBeNull();
  });

  it('should resume the remaining time after hover', () => {
    service.success('Gespeichert.');
    fixture.detectChanges();

    vi.advanceTimersByTime(1000);

    getToast().dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    vi.advanceTimersByTime(6000);

    getToast().dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();

    vi.advanceTimersByTime(1999);

    expect(service.currentToast()).not.toBeNull();

    vi.advanceTimersByTime(1);

    expect(service.currentToast()).toBeNull();
  });

  it('should wait for the exit animation before showing the next toast', () => {
    const container = host.querySelector<HTMLElement>('.toast-container')!;

    const createAnimation = () => ({
      cancel: vi.fn(),
      onfinish: null as (() => void) | null,
    });

    const exit = createAnimation();

    const animate = vi.fn(createAnimation)
      .mockReturnValueOnce(createAnimation())
      .mockReturnValueOnce(exit);

    Object.defineProperty(container, 'animate', { value: animate });

    service.success('A');
    service.success('B');
    fixture.detectChanges();

    getCloseButton().click();
    getCloseButton().click();
    fixture.detectChanges();

    expect(animate).toHaveBeenCalledTimes(2);
    expect(service.currentToast()?.message).toBe('A');

    exit.onfinish!();
    fixture.detectChanges();

    expect(service.currentToast()?.message).toBe('B');
    expect(animate).toHaveBeenCalledTimes(3);
  });

  it('should still allow dismissal after a motion preference change', () => {
    let reduced = true;

    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));

    const container = host.querySelector<HTMLElement>('.toast-container')!;

    const animate = vi.fn(() => ({
      cancel: vi.fn(),
      onfinish: null as (() => void) | null,
    }));

    Object.defineProperty(container, 'animate', { value: animate });

    try {
      service.success('A');
      service.error('B');
      fixture.detectChanges();

      reduced = false;

      getCloseButton().click();
      fixture.detectChanges();

      animate.mock.results[0].value.onfinish!();
      fixture.detectChanges();

      expect(service.currentToast()?.message).toBe('B');

      getCloseButton().click();

      expect(animate).toHaveBeenCalledTimes(3);

      animate.mock.results[2].value.onfinish!();

      expect(service.currentToast()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
