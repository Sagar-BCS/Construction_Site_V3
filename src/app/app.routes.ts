import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { redirectIfAuthenticatedGuard } from './core/auth/redirect-if-authenticated.guard';
import { roleGuard } from './core/auth/role.guard';
import { loadLoginComponent } from './features/auth/login-component.loader';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [redirectIfAuthenticatedGuard],
    data: { preload: false },
    loadComponent: loadLoginComponent,
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/app-layout/app-layout.component').then(
        (m) => m.AppLayoutComponent,
      ),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        data: { breadcrumb: 'Dashboard' },
        loadComponent: () =>
          import('./features/dashboard/dashboard-placeholder.component').then(
            (m) => m.DashboardPlaceholderComponent,
          ),
      },
      {
        path: 'sites',
        canActivate: [roleGuard],
        data: {
          breadcrumb: 'Sites',
          roles: ['SuperAdmin', 'Admin', 'Manager'],
        },
        loadComponent: () =>
          import('./features/sites/site-list/site-list.component').then(
            (m) => m.SiteListComponent,
          ),
      },
      {
        path: 'sites/:id',
        canActivate: [roleGuard],
        data: {
          breadcrumb: 'Site Details',
          roles: ['SuperAdmin', 'Admin', 'Manager'],
        },
        loadComponent: () =>
          import('./features/sites/site-detail/site-detail.component').then(
            (m) => m.SiteDetailComponent,
          ),
      },
      {
        path: 'settings',
        data: { breadcrumb: 'Settings', tab: 'profile' },
        loadComponent: () =>
          import('./features/settings/settings-page.component').then(
            (m) => m.SettingsPageComponent,
          ),
      },
      {
        path: 'settings/profile',
        data: { breadcrumb: 'Profile', tab: 'profile' },
        loadComponent: () =>
          import('./features/settings/settings-page.component').then(
            (m) => m.SettingsPageComponent,
          ),
      },
      {
        path: 'settings/preferences',
        data: { breadcrumb: 'Preferences', tab: 'preferences' },
        loadComponent: () =>
          import('./features/settings/settings-page.component').then(
            (m) => m.SettingsPageComponent,
          ),
      },
      {
        path: 'settings/security',
        data: { breadcrumb: 'Security', tab: 'security' },
        loadComponent: () =>
          import('./features/settings/settings-page.component').then(
            (m) => m.SettingsPageComponent,
          ),
      },
    ],
  },
  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./features/errors/unauthorized-page.component').then(
        (m) => m.UnauthorizedPageComponent,
      ),
  },
  {
    path: '404',
    loadComponent: () =>
      import('./features/errors/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/errors/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];
