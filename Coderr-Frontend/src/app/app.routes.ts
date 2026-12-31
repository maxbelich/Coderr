import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { authGuard } from './shared/guards/auth.guard';
import { guestGuard } from './shared/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Coderr/ Freelancer und Dienstleistungen',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login),
    title: 'Anmelden | Coderr',
  },
  {
    path: 'guest-login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/guest-login/guest-login').then(m => m.GuestLogin),
    title: 'Als Gast starten | Coderr',
  },
  {
    path: 'registration',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/registration/registration').then(m => m.Registration),
    title: 'Registrieren | Coderr',
  },
  {
    path: 'offers',
    loadComponent: () =>
      import('./pages/offer-list/offer-list').then(m => m.OfferList),
    title: 'Angebote | Coderr',
  },
  {
    path: 'offers/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/offer-detail/offer-detail').then(m => m.OfferDetail),
    title: 'Angebotsdetails | Coderr',
  },
  {
    path: 'business-profile/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/business-profile/business-profile').then(
        m => m.BusinessProfile
      ),
    title: 'Anbieterprofil | Coderr',
  },
  {
    path: 'customer-profile/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/customer-profile/customer-profile').then(
        m => m.CustomerProfile
      ),
    title: 'Kundenprofil | Coderr',
  },
  {
    path: 'my-profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/own-profile/own-profile').then(m => m.OwnProfile),
    title: 'Mein Profil | Coderr',
  },
  {
    path: 'legal-notice',
    loadComponent: () =>
      import('./pages/legal-notice/legal-notice').then(m => m.LegalNotice),
    title: 'Impressum | Coderr',
  },
  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('./pages/privacy-policy/privacy-policy').then(
        m => m.PrivacyPolicy
      ),
    title: 'Datenschutz | Coderr',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found').then(m => m.NotFound),
    title: 'Seite nicht gefunden | Coderr',
  },
];
