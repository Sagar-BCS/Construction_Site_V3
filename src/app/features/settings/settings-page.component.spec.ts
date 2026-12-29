import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/auth/auth.service';
import { TokenService } from '../../core/auth/token.service';
import { PreferencesService } from '../../core/config/preferences.service';
import { NotificationService } from '../../core/http/notification.service';
import { formatAppDate } from '../../shared/utils/date-format.util';
import { SettingsPageComponent } from './settings-page.component';

describe('SettingsPageComponent', () => {
  let fixture: ComponentFixture<SettingsPageComponent>;
  let authServiceMock: {
    currentUser: ReturnType<typeof signal<{ id: string; fullName: string; email: string; role: string } | null>>;
    changePassword: ReturnType<typeof vi.fn>;
    getErrorMessage: ReturnType<typeof vi.fn>;
  };
  let notificationSpy: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let preferences: PreferencesService;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-density');

    authServiceMock = {
      currentUser: signal({
        id: 'USR-42',
        fullName: 'Aarav Patel',
        email: 'aarav@buildcore.local',
        role: 'Supervisor',
      }),
      changePassword: vi.fn(),
      getErrorMessage: vi.fn(() => 'Current password is incorrect.'),
    };

    notificationSpy = {
      success: vi.fn(),
      error: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SettingsPageComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        {
          provide: TokenService,
          useValue: { expiresAt: signal('2026-12-20T10:00:00Z') },
        },
        { provide: NotificationService, useValue: notificationSpy },
      ],
    }).compileComponents();

    preferences = TestBed.inject(PreferencesService);
    fixture = TestBed.createComponent(SettingsPageComponent);
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-density');
  });

  it('renders profile details with role badge and formatted session expiry', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Aarav Patel');
    expect(text).toContain('aarav@buildcore.local');
    expect(text).toContain('Supervisor');
    expect(text).toContain('USR-42');
    expect(text).toContain(
      formatAppDate('2026-12-20T10:00:00Z', 'dd MMM yyyy', true),
    );
  });

  it('updates theme, density, dateFormat preview, and resets defaults on Preferences tab', async () => {
    const prefTab = Array.from(
      fixture.nativeElement.querySelectorAll('[role="tab"]'),
    ).find((el) => (el as HTMLElement).textContent?.includes('Preferences')) as HTMLButtonElement;
    prefTab.click();
    await fixture.whenStable();

    const isoFormatBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.includes('yyyy-MM-dd')) as HTMLButtonElement;
    isoFormatBtn.click();
    await fixture.whenStable();

    expect(preferences.dateFormat()).toBe('yyyy-MM-dd');
    const preview = fixture.nativeElement.querySelector(
      '[data-testid="date-format-preview"]',
    ) as HTMLElement;
    expect(preview.textContent?.trim()).toBe('2026-12-20');

    const resetBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.includes('Reset to defaults')) as HTMLButtonElement;
    resetBtn.click();
    await fixture.whenStable();

    expect(preferences.dateFormat()).toBe('dd MMM yyyy');
    expect(notificationSpy.success).toHaveBeenCalledWith(
      'Preferences reset to defaults.',
    );
  });

  it('validates change-password Signal Form, shows inline alert on 400, and resets on 200', async () => {
    fixture.componentRef.setInput('tab', 'security');
    await fixture.whenStable();

    const submitBtn = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(false);

    // Empty submit triggers validation errors
    submitBtn.click();
    await fixture.whenStable();

    const errors = Array.from(
      fixture.nativeElement.querySelectorAll('mat-error'),
    ) as HTMLElement[];
    expect(errors.map((e) => e.textContent?.trim())).toContain(
      'Current password is required',
    );
    expect(errors.map((e) => e.textContent?.trim())).toContain(
      'New password is required',
    );
    expect(authServiceMock.changePassword).not.toHaveBeenCalled();

    // Fill valid inputs
    const inputs = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    ) as HTMLInputElement[];
    const setVal = (input: HTMLInputElement, value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };

    setVal(inputs[0], 'OldPass123');
    setVal(inputs[1], 'NewPass456');
    setVal(inputs[2], 'NewPass456');
    await fixture.whenStable();

    // Failed API call -> inline role="alert", no duplicate snackbar error
    authServiceMock.changePassword.mockRejectedValueOnce(new Error('400'));
    submitBtn.click();
    await fixture.whenStable();

    const alertEl = fixture.nativeElement.querySelector(
      '[role="alert"]',
    ) as HTMLElement;
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent).toContain('Current password is incorrect.');
    expect(notificationSpy.error).not.toHaveBeenCalled();

    // Successful API call -> clears inputs + shows success toast
    authServiceMock.changePassword.mockResolvedValueOnce({
      message: 'Password changed successfully.',
    });
    submitBtn.click();
    await fixture.whenStable();

    expect(authServiceMock.changePassword).toHaveBeenCalledWith({
      currentPassword: 'OldPass123',
      newPassword: 'NewPass456',
      confirmPassword: 'NewPass456',
    });
    expect(notificationSpy.success).toHaveBeenCalledWith(
      'Password changed successfully.',
    );
    expect(inputs[0].value).toBe('');
    expect(inputs[1].value).toBe('');
    expect(inputs[2].value).toBe('');
  });
});
