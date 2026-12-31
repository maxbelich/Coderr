import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  NavigationSkipped,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { filter } from 'rxjs';

import { AuthService } from '../../shared/services/auth.service';
import { ThemeService } from '../../shared/services/theme.service';
import { ToastService } from '../../shared/services/toast.service';
import { ProfileMenu } from './profile-menu/profile-menu';

@Component({
  imports: [NgTemplateOutlet, ProfileMenu, RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
  host: {
    '(document:keydown.escape)': 'handleEscape()',
  },
})
export class Header {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  private readonly menuToggle =
    viewChild<ElementRef<HTMLButtonElement>>('menuToggle');

  private readonly mobileQuery =
    this.document.defaultView?.matchMedia?.('(max-width: 800px)');

  private readonly toasts = inject(ToastService);
  private readonly brand = viewChild.required<ElementRef<HTMLAnchorElement>>('brand');
  private readonly profileMenu = viewChild(ProfileMenu);
  protected readonly auth = inject(AuthService);
  protected readonly themeService = inject(ThemeService);
  protected readonly isMobile = signal(this.mobileQuery?.matches ?? false);
  protected readonly isMenuOpen = signal(false);

  constructor() {
    this.observeViewport();
    this.observeNavigation();
  }

  protected logout(): void {
    this.profileMenu()?.close();
    this.auth.logout();
    this.toasts.clear();
    void this.router.navigateByUrl('/', { replaceUrl: true });
    this.brand().nativeElement.focus();
  }

  protected toggleMenu(): void {
    this.isMenuOpen.update(isOpen => !isOpen);
  }

  protected handleEscape(): void {
    if (!this.isMenuOpen()) {
      return;
    }

    this.isMenuOpen.set(false);
    this.menuToggle()?.nativeElement.focus();
  }

  private observeViewport(): void {
    const onViewportChange = (event: MediaQueryListEvent): void => {
      this.isMobile.set(event.matches);
      this.isMenuOpen.set(false);
    };

    this.mobileQuery?.addEventListener('change', onViewportChange);

    this.destroyRef.onDestroy(() => {
      this.mobileQuery?.removeEventListener('change', onViewportChange);
    });
  }

  private observeNavigation(): void {
    this.router.events
      .pipe(
        filter(
          event =>
            event instanceof NavigationEnd ||
            event instanceof NavigationSkipped,
        ),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.profileMenu()?.close();
        this.isMenuOpen.set(false);
      });
  }
}
