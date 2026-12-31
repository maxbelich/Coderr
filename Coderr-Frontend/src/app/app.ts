import { Component, effect, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { Toast } from './shared/components/toast/toast';
import { authGuard, createLoginRedirect } from './shared/guards/auth.guard';
import { AuthService } from './shared/services/auth.service';

@Component({
  imports: [RouterOutlet, Header, Footer, Toast],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      if (this.auth.isAuthenticated() || this.router.currentNavigation()) return;

      const route = this.router.routerState.snapshot.root.firstChild;
      if (!route?.routeConfig?.canActivate?.includes(authGuard)) return;

      const login = createLoginRedirect(this.router, this.router.url);
      void this.router.navigateByUrl(login, { replaceUrl: true });
    });
  }
}
