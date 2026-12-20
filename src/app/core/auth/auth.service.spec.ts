import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NotificationService } from '../http/notification.service';
import { errorInterceptor } from '../http/error.interceptor';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';

describe('AuthService & HTTP Interceptors', () => {
  let authService: AuthService;
  let tokenService: TokenService;
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let notificationSpy: { error: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    notificationSpy = { error: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: notificationSpy },
      ],
    });

    authService = TestBed.inject(AuthService);
    tokenService = TestBed.inject(TokenService);
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('posts login without Authorization header and stores session on success', async () => {
    const loginPromise = authService.login({
      email: 'admin@gmail.com',
      password: 'Password123',
    });

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v2/auth/login'));
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(req.request.body).toEqual({
      email: 'admin@gmail.com',
      password: 'Password123',
    });

    req.flush({
      token: 'v2-jwt-token',
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      user: {
        id: '1',
        fullName: 'Admin User',
        email: 'admin@gmail.com',
        role: 'Admin',
      },
    });

    const result = await loginPromise;
    expect(result.user.role).toBe('Admin');
    expect(authService.isAuthenticated()).toBe(true);
    expect(authService.hasAnyRole(['Admin'])).toBe(true);
    expect(authService.hasAnyRole(['SuperAdmin'])).toBe(false);
    expect(notificationSpy.error).not.toHaveBeenCalled();
  });

  it('does not fire duplicate snackbar toast on 401 login failure', async () => {
    const loginPromise = authService.login({
      email: 'admin@gmail.com',
      password: 'wrong',
    });

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v2/auth/login'));
    req.flush(
      {
        title: 'auth.invalid_credentials',
        detail: 'Invalid email or password.',
        status: 401,
      },
      { status: 401, statusText: 'Unauthorized' },
    );

    await expect(loginPromise).rejects.toBeDefined();
    expect(notificationSpy.error).not.toHaveBeenCalled();
  });

  it('attaches Bearer token for protected /api/ requests and clears on 401', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    tokenService.setSession(
      'active-token',
      new Date(Date.now() + 3600_000).toISOString(),
      {
        id: '2',
        fullName: 'Super Admin',
        email: 'super@gmail.com',
        role: 'SuperAdmin',
      },
    );

    expect(authService.hasAnyRole(['Admin'])).toBe(false);
    expect(authService.hasAnyRole(['SuperAdmin'])).toBe(true);

    http.get('/api/v2/dashboard/menu').subscribe({
      error: () => {
        // Expected 401
      },
    });

    const req = httpMock.expectOne('/api/v2/dashboard/menu');
    expect(req.request.headers.get('Authorization')).toBe('Bearer active-token');
    req.flush(
      { detail: 'Token expired', status: 401 },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(tokenService.isAuthenticated()).toBe(false);
    expect(notificationSpy.error).toHaveBeenCalledWith('Token expired');
    expect(navigateSpy).toHaveBeenCalledWith(['/login'], {
      queryParams: { reason: 'session-expired' },
    });
  });
});
