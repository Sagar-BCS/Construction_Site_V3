import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { authGuard } from './auth.guard';
import { redirectIfAuthenticatedGuard } from './redirect-if-authenticated.guard';
import { roleGuard } from './role.guard';
import { TokenService } from './token.service';

describe('Auth & Role Guards', () => {
  let tokenService: TokenService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    tokenService = TestBed.inject(TokenService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('authGuard redirects unauthenticated users to /login with returnUrl', () => {
    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/dashboard' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/login?returnUrl=%2Fdashboard');
  });

  it('roleGuard redirects to /unauthorized when user lacks required role', () => {
    tokenService.setSession(
      'jwt',
      new Date(Date.now() + 3600_000).toISOString(),
      {
        id: '3',
        fullName: 'Field Employee',
        email: 'emp@gmail.com',
        role: 'Employee',
      },
    );

    const route = {
      data: { roles: ['Admin', 'SuperAdmin'] },
    } as unknown as ActivatedRouteSnapshot;
    const state = { url: '/users' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => roleGuard(route, state));
    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/unauthorized');
  });

  it('redirectIfAuthenticatedGuard redirects signed-in users to /dashboard', () => {
    tokenService.setSession(
      'jwt',
      new Date(Date.now() + 3600_000).toISOString(),
      {
        id: '4',
        fullName: 'Manager User',
        email: 'manager@gmail.com',
        role: 'Manager',
      },
    );

    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/login' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() =>
      redirectIfAuthenticatedGuard(route, state),
    );
    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/dashboard');
  });
});
