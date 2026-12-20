import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TokenService } from '../auth/token.service';
import { MenuService } from './menu.service';

describe('MenuService', () => {
  let menuService: MenuService;
  let tokenService: TokenService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    tokenService = TestBed.inject(TokenService);
    menuService = TestBed.inject(MenuService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('skips HTTP request when unauthenticated', () => {
    TestBed.tick();
    httpMock.expectNone((r) => r.url.endsWith('/api/v2/dashboard/menu'));
    expect(menuService.groups()).toEqual([]);
    expect(menuService.flatItems()).toEqual([]);
  });

  it('loads and sorts authorized menu groups and items when authenticated', async () => {
    tokenService.setSession(
      'jwt-123',
      new Date(Date.now() + 3600_000).toISOString(),
      {
        id: '1',
        fullName: 'Admin User',
        email: 'admin@gmail.com',
        role: 'Admin',
      },
    );

    TestBed.tick();
    const req = httpMock.expectOne((r) =>
      r.url.endsWith('/api/v2/dashboard/menu'),
    );
    expect(req.request.method).toBe('GET');

    req.flush([
      {
        groupName: 'Management',
        displayOrder: 2,
        items: [
          {
            id: 4,
            title: 'Users',
            route: '/users',
            icon: 'users',
            displayOrder: 4,
            groupName: 'Management',
          },
          {
            id: 3,
            title: 'Sites',
            route: '/sites',
            icon: 'building-2',
            displayOrder: 3,
            groupName: 'Management',
          },
        ],
      },
      {
        groupName: 'Daily Ops',
        displayOrder: 1,
        items: [
          {
            id: 1,
            title: 'Dashboard',
            route: '/dashboard',
            icon: 'layout-dashboard',
            displayOrder: 1,
            groupName: 'Daily Ops',
          },
        ],
      },
    ]);

    await TestBed.inject(HttpTestingController);
    await new Promise((r) => setTimeout(r, 0));

    const groups = menuService.groups();
    expect(groups.length).toBe(2);
    expect(groups[0].groupName).toBe('Daily Ops');
    expect(groups[1].items.map((i) => i.title)).toEqual(['Sites', 'Users']);
    expect(menuService.flatItems().length).toBe(3);
  });

  it('resolves Lucide icon keys with route and compass fallbacks', () => {
    expect(menuService.resolveIcon('tractor', '/machinery')).toBe('tractor');
    expect(menuService.resolveIcon('unknown-icon', '/stocks')).toBe('package');
    expect(menuService.resolveIcon('unknown-icon', '/other')).toBe('compass');
  });
});
