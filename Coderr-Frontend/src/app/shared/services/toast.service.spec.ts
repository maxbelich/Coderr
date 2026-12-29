import { TestBed } from '@angular/core/testing';

import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});

    service = TestBed.inject(ToastService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should start without a toast', () => {
    expect(service.currentToast()).toBeNull();
  });

  it('should display a success message', () => {
    service.success('Profil gespeichert.');

    expect(service.currentToast()).toEqual({
      id: expect.any(Number),
      type: 'success',
      message: 'Profil gespeichert.',
    });
  });

  it('should display an error message', () => {
    service.error('Speichern fehlgeschlagen.');

    expect(service.currentToast()).toEqual({
      id: expect.any(Number),
      type: 'error',
      message: 'Speichern fehlgeschlagen.',
    });
  });

  it('should remove the current toast', () => {
    service.success('Profil gespeichert.');

    const toast = service.currentToast()!;

    service.dismiss(toast.id);

    expect(service.currentToast()).toBeNull();
  });

  it('should display messages in the order they were added', () => {
    service.success('Erste Meldung.');
    service.error('Zweite Meldung.');
    service.success('Dritte Meldung.');

    expect(service.currentToast()?.message).toBe('Erste Meldung.');

    service.dismiss(service.currentToast()!.id);

    expect(service.currentToast()?.message).toBe('Zweite Meldung.');

    service.dismiss(service.currentToast()!.id);

    expect(service.currentToast()?.message).toBe('Dritte Meldung.');

    service.dismiss(service.currentToast()!.id);

    expect(service.currentToast()).toBeNull();
  });

  it('should assign unique IDs to messages', () => {
    service.success('Erste Meldung.');
    service.success('Zweite Meldung.');

    const firstId = service.currentToast()!.id;

    service.dismiss(firstId);

    const secondId = service.currentToast()!.id;

    expect(secondId).not.toBe(firstId);
  });

  it('should ignore unknown toast IDs', () => {
    service.success('Profil gespeichert.');

    const toast = service.currentToast();

    service.dismiss(-1);

    expect(service.currentToast()).toBe(toast);
  });

  it('should not dismiss the next toast when an old ID is reused', () => {
    service.success('Erste Meldung.');
    service.error('Zweite Meldung.');

    const firstId = service.currentToast()!.id;

    service.dismiss(firstId);
    service.dismiss(firstId);

    expect(service.currentToast()?.message).toBe('Zweite Meldung.');
  });

  it('should ignore empty messages', () => {
    service.success('');
    service.error('   ');

    expect(service.currentToast()).toBeNull();
  });

  it('should trim surrounding whitespace', () => {
    service.success('  Profil gespeichert.  ');

    expect(service.currentToast()?.message).toBe('Profil gespeichert.');
  });
});
