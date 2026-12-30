import { HttpClient } from '@angular/common/http';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { appConfig } from './app.config';

describe('Application configuration', () => {
  const storageKey = 'coderr-theme';

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    document.documentElement.removeAttribute('data-theme');

    TestBed.configureTestingModule({
      providers: appConfig.providers,
    });
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
    document.documentElement.removeAttribute('data-theme');
  });

  it('should provide the HTTP client', () => {
    expect(TestBed.inject(HttpClient)).toBeInstanceOf(HttpClient);
  });

  it('should initialize the default theme on application startup', async () => {
    await TestBed.inject(ApplicationInitStatus).donePromise;

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('should restore the saved theme on application startup', async () => {
    localStorage.setItem(storageKey, 'dark');

    await TestBed.inject(ApplicationInitStatus).donePromise;

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
