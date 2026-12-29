import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { MenuService } from '../../core/config/menu.service';
import { PreferencesService } from '../../core/config/preferences.service';
import { MenuGroupResponse } from '../../core/models/menu.model';
import { AppLayoutComponent } from './app-layout.component';

const MOCK_GROUPS: MenuGroupResponse[] = [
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
      {
        id: 2,
        title: 'Attendance',
        route: '/attendance',
        icon: 'calendar-check',
        displayOrder: 2,
        groupName: 'Daily Ops',
      },
    ],
  },
  {
    groupName: 'Management',
    displayOrder: 2,
    items: [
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
];

describe('AppLayoutComponent', () => {
  let fixture: ComponentFixture<AppLayoutComponent>;
  let preferences: PreferencesService;
  let currentUserSignal = signal({
    id: '1',
    fullName: '',
    email: '',
    role: 'Admin',
  });

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-density');
    currentUserSignal = signal({
      id: '1',
      fullName: '',
      email: '',
      role: 'Admin',
    });

    await TestBed.configureTestingModule({
      imports: [AppLayoutComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            currentUser: currentUserSignal.asReadonly(),
            isAuthenticated: () => true,
            userRole: () => 'Admin',
            hasAnyRole: (roles: readonly string[]) => roles.includes('Admin'),
            logout: vi.fn(),
          },
        },
        {
          provide: MenuService,
          useValue: {
            groups: signal(MOCK_GROUPS),
            flatItems: signal(MOCK_GROUPS.flatMap((g) => g.items)),
            isLoading: signal(false),
            hasError: signal(false),
            reload: vi.fn(),
            resolveIcon: (icon: string) => icon,
          },
        },
      ],
    }).compileComponents();

    preferences = TestBed.inject(PreferencesService);
    fixture = TestBed.createComponent(AppLayoutComponent);
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-density');
  });

  it('renders dynamic menu groups and falls back to User when fullName/email are empty', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Daily Ops');
    expect(text).toContain('Dashboard');
    expect(text).toContain('Attendance');
    expect(text).toContain('Management');
    expect(text).toContain('Sites');
    expect(text).toContain('User');
  });

  it('toggles desktop sidebar collapsed rail with overflow-hidden', async () => {
    const aside = fixture.nativeElement.querySelector('aside') as HTMLElement;
    expect(aside.className).toContain('w-64');

    const collapseBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Collapse sidebar"]',
    ) as HTMLButtonElement;
    collapseBtn.click();
    await fixture.whenStable();

    expect(aside.className).toContain('w-20');
    expect(aside.className).toContain('overflow-hidden');
  });

  it('updates UI density and theme from header controls', async () => {
    const compactBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.trim() === 'Compact') as HTMLButtonElement;

    compactBtn.click();
    await fixture.whenStable();

    expect(preferences.density()).toBe('compact');
    expect(document.documentElement.getAttribute('data-density')).toBe('compact');

    const themeBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Switch to dark mode"]',
    ) as HTMLButtonElement;
    themeBtn.click();
    await fixture.whenStable();

    expect(preferences.theme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('opens Command Palette on Ctrl+K and closes on Escape', async () => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
    );
    await fixture.whenStable();

    const dialog = fixture.nativeElement.querySelector(
      '[role="dialog"][aria-label="Quick command palette"]',
    ) as HTMLElement;
    expect(dialog).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelector(
        '[role="dialog"][aria-label="Quick command palette"]',
      ),
    ).toBeNull();
  });

  it('opens mobile bottom bar drawer and triggers account menu sign out', async () => {
    const moreBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.trim() === 'More') as HTMLButtonElement;
    moreBtn.click();
    await fixture.whenStable();

    const aside = fixture.nativeElement.querySelector('aside') as HTMLElement;
    expect(aside.className).toContain('translate-x-0');

    const accountBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Account menu"]',
    ) as HTMLButtonElement;
    accountBtn.click();
    await fixture.whenStable();

    const signOutBtn = fixture.nativeElement.querySelector(
      '[role="menu"] button[role="menuitem"]',
    ) as HTMLButtonElement;
    expect(signOutBtn).not.toBeNull();
    signOutBtn.click();
    await fixture.whenStable();

    const authMock = TestBed.inject(AuthService);
    expect(authMock.logout).toHaveBeenCalledWith(true);
  });
});
