import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { DevLoginComponent } from './dev-login.component';

describe('DevLoginComponent', () => {
  let fixture: ComponentFixture<DevLoginComponent>;
  let authServiceMock: {
    login: ReturnType<typeof vi.fn>;
    getErrorMessage: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    authServiceMock = {
      login: vi.fn(),
      getErrorMessage: vi.fn(() => 'Invalid email or password.'),
    };

    await TestBed.configureTestingModule({
      imports: [DevLoginComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DevLoginComponent);
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  it('renders 5 role quick-fill buttons and populates credentials on click', async () => {
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];
    const roleLabels = ['SuperAdmin', 'Admin', 'Manager', 'Supervisor', 'Employee'];

    for (const label of roleLabels) {
      expect(buttons.some((b) => b.textContent?.includes(label))).toBe(true);
    }

    const adminButton = buttons.find((b) => b.textContent?.trim() === 'Admin');
    adminButton?.click();
    await fixture.whenStable();

    const emailInput = fixture.nativeElement.querySelector(
      'input[type="email"]',
    ) as HTMLInputElement;
    const passwordInput = fixture.nativeElement.querySelector(
      'input[autocomplete="current-password"]',
    ) as HTMLInputElement;

    expect(emailInput.value).toBe('admin@gmail.com');
    expect(passwordInput.value).toBe('Password123');
  });

  it('keeps submit button clickable when invalid and reveals validation errors on submit', async () => {
    const submitButton = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(false);

    submitButton.click();
    await fixture.whenStable();

    const errors = Array.from(
      fixture.nativeElement.querySelectorAll('mat-error'),
    ) as HTMLElement[];
    expect(errors.map((e) => e.textContent?.trim())).toContain(
      'Email address is required',
    );
    expect(errors.map((e) => e.textContent?.trim())).toContain(
      'Password is required',
    );
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('displays inline role="alert" banner on failed login and navigates on valid submit', async () => {
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];
    buttons.find((b) => b.textContent?.trim() === 'Manager')?.click();
    await fixture.whenStable();

    authServiceMock.login.mockRejectedValueOnce(new Error('401'));
    const submitButton = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    submitButton.click();
    await fixture.whenStable();

    const alertBanner = fixture.nativeElement.querySelector(
      '[role="alert"]',
    ) as HTMLElement;
    expect(alertBanner).not.toBeNull();
    expect(alertBanner.textContent).toContain('Invalid email or password.');

    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    authServiceMock.login.mockResolvedValueOnce({
      token: 'jwt',
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      user: {
        id: '1',
        fullName: 'Manager',
        email: 'manager@gmail.com',
        role: 'Manager',
      },
    });

    submitButton.click();
    await fixture.whenStable();
    expect(navigateSpy).toHaveBeenCalledWith('/dashboard');
  });
});
