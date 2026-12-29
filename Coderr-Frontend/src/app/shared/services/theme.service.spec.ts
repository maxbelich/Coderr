import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const storageKey = 'coderr-theme';

  beforeEach(() => {
    TestBed.configureTestingModule({});

    localStorage.removeItem(storageKey);
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();

    localStorage.removeItem(storageKey);
    document.documentElement.removeAttribute('data-theme');
  });

  it('should create', () => {
    const service = TestBed.inject(ThemeService);

    expect(service).toBeTruthy();
  });

  it('should use light as the default theme', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('should restore a saved theme', () => {
    localStorage.setItem(storageKey, 'dark');

    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('should fall back to light for an invalid saved theme', () => {
    localStorage.setItem(storageKey, 'invalid');

    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('light');
  });

  it('should apply and save the selected theme', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');

    expect(service.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(storageKey)).toBe('dark');
  });

  it('should support the system theme', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('system');

    expect(service.theme()).toBe('system');
    expect(document.documentElement.getAttribute('data-theme')).toBe('system');
    expect(localStorage.getItem(storageKey)).toBe('system');
  });

  it('should toggle between light and dark', () => {
    const service = TestBed.inject(ThemeService);

    service.toggleTheme();

    expect(service.theme()).toBe('dark');

    service.toggleTheme();

    expect(service.theme()).toBe('light');
  });

  it('should switch to light when the system prefers dark', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));

    const service = TestBed.inject(ThemeService);

    service.setTheme('system');
    service.toggleTheme();

    expect(service.theme()).toBe('light');
  });

  it('should switch to dark when the system prefers light', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }));

    const service = TestBed.inject(ThemeService);

    service.setTheme('system');
    service.toggleTheme();

    expect(service.theme()).toBe('dark');
  });

  it('should fall back to light when reading storage fails', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('light');
  });

  it('should change the theme when saving to storage fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');

    expect(service.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
