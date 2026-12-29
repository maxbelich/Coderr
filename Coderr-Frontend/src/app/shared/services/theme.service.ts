import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark' | 'system';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'coderr-theme';
  private readonly currentTheme = signal<Theme>(this.loadTheme());

  readonly theme = this.currentTheme.asReadonly();

  constructor() {
    this.applyTheme(this.theme());
  }

  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    this.applyTheme(theme);
    this.saveTheme(theme);
  }

  toggleTheme(): void {
    const theme = this.theme();

    const isDark =
      theme === 'dark' ||
      (theme === 'system' &&
        this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches);

    this.setTheme(isDark ? 'light' : 'dark');
  }

  private applyTheme(theme: Theme): void {
    this.document.documentElement.setAttribute('data-theme', theme);
  }

  private loadTheme(): Theme {
    try {
      const theme = this.document.defaultView?.localStorage.getItem(this.storageKey);

      if (theme === 'light' || theme === 'dark' || theme === 'system') {
        return theme;
      }
    } catch {
      return 'light';
    }

    return 'light';
  }

  private saveTheme(theme: Theme): void {
    try {
      this.document.defaultView?.localStorage.setItem(this.storageKey, theme);
    } catch {
      // Theme switching remains available without browser storage.
    }
  }
}
