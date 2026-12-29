import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  FormField,
  form,
  maxLength,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  LucideCalendar,
  LucideCircleExclamationPoint,
  LucideEye,
  LucideEyeOff,
  LucideKeyRound,
  LucideLock,
  LucideMoon,
  LucideRotateCcw,
  LucideSlidersHorizontal,
  LucideSun,
  LucideUser,
} from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { TokenService } from '../../core/auth/token.service';
import { PreferencesService } from '../../core/config/preferences.service';
import { NotificationService } from '../../core/http/notification.service';
import {
  DateFormatPreference,
  UiDensity,
} from '../../core/models/preferences.model';
import { AppDatePipe } from '../../shared/pipes/app-date.pipe';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

export type SettingsTab = 'profile' | 'preferences' | 'security';

interface PasswordFormModel {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const DENSITY_OPTIONS: readonly {
  value: UiDensity;
  label: string;
  hint: string;
}[] = [
  { value: 'compact', label: 'Compact', hint: '32px dense desktop rows' },
  { value: 'normal', label: 'Normal', hint: '44px balanced spacing' },
  { value: 'spacious', label: 'Spacious', hint: '52px touch-first rows' },
];

const DATE_FORMAT_OPTIONS: readonly {
  value: DateFormatPreference;
  label: string;
}[] = [
  { value: 'dd MMM yyyy', label: 'dd MMM yyyy (e.g. 20 Dec 2026)' },
  { value: 'yyyy-MM-dd', label: 'yyyy-MM-dd (ISO 2026-12-20)' },
  { value: 'dd-MM-yyyy', label: 'dd-MM-yyyy (20-12-2026)' },
];

@Component({
  selector: 'app-settings-page',
  imports: [
    Tabs,
    TabList,
    Tab,
    TabPanel,
    TabContent,
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    StatusBadgeComponent,
    AppDatePipe,
    LucideUser,
    LucideSlidersHorizontal,
    LucideKeyRound,
    LucideSun,
    LucideMoon,
    LucideCalendar,
    LucideRotateCcw,
    LucideLock,
    LucideEye,
    LucideEyeOff,
    LucideCircleExclamationPoint,
  ],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {
  protected readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  protected readonly preferences = inject(PreferencesService);
  private readonly notifications = inject(NotificationService);

  /** Route data binding from /settings, /settings/profile, /settings/preferences, /settings/security */
  readonly tab = input<SettingsTab>('profile');

  protected readonly selectedTab = signal<SettingsTab>('profile');
  protected readonly densityOptions = DENSITY_OPTIONS;
  protected readonly dateFormatOptions = DATE_FORMAT_OPTIONS;
  protected readonly previewDate = new Date(2026, 11, 20, 14, 30);

  protected readonly displayName = computed(() => {
    const user = this.authService.currentUser();
    return user?.fullName?.trim() || user?.email?.trim() || 'User';
  });

  protected readonly userInitials = computed(() => {
    const name = this.displayName();
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  protected readonly userEmail = computed(
    () => this.authService.currentUser()?.email?.trim() || '—',
  );

  protected readonly userRole = computed(
    () => this.authService.currentUser()?.role?.trim() || '—',
  );

  protected readonly userId = computed(
    () => this.authService.currentUser()?.id?.trim() || '—',
  );

  protected readonly sessionExpiresAt = computed(
    () => this.tokenService.expiresAt() || '',
  );

  // Security tab: Signal Form for POST /api/v2/auth/change-password
  protected readonly passwordModel = signal<PasswordFormModel>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  protected readonly passwordForm = form(this.passwordModel, (s) => {
    required(s.currentPassword, { message: 'Current password is required' });
    maxLength(s.currentPassword, 128, {
      message: 'Current password cannot exceed 128 characters',
    });

    required(s.newPassword, { message: 'New password is required' });
    minLength(s.newPassword, 8, {
      message: 'New password must be at least 8 characters',
    });
    maxLength(s.newPassword, 128, {
      message: 'New password cannot exceed 128 characters',
    });
    validate(s.newPassword, ({ value, valueOf }) => {
      const next = value();
      if (!next || next.length < 8) {
        return undefined;
      }
      if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) {
        return {
          kind: 'weakPassword',
          message:
            'New password must contain at least one letter and one digit',
        };
      }
      if (next === valueOf(s.currentPassword)) {
        return {
          kind: 'passwordReused',
          message: 'New password must be different from the current password',
        };
      }
      return undefined;
    });

    required(s.confirmPassword, {
      message: 'Please confirm your new password',
    });
    validate(s.confirmPassword, ({ value, valueOf }) => {
      const confirm = value();
      if (!confirm) {
        return undefined;
      }
      if (confirm !== valueOf(s.newPassword)) {
        return {
          kind: 'passwordMismatch',
          message: 'New password and confirmation do not match',
        };
      }
      return undefined;
    });
  });

  protected readonly hideCurrentPassword = signal(true);
  protected readonly hideNewPassword = signal(true);
  protected readonly hideConfirmPassword = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly apiError = signal('');

  constructor() {
    effect(() => {
      const targetTab = this.tab();
      if (
        targetTab === 'profile' ||
        targetTab === 'preferences' ||
        targetTab === 'security'
      ) {
        this.selectedTab.set(targetTab);
      }
    });
  }

  protected onTabChange(value: string | undefined): void {
    if (value === 'profile' || value === 'preferences' || value === 'security') {
      this.selectedTab.set(value);
      this.apiError.set('');
    }
  }

  protected onResetPreferences(): void {
    this.preferences.resetDefaults();
    this.notifications.success('Preferences reset to defaults.');
  }

  protected onChangePassword(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.apiError.set('');

    void submit(this.passwordForm, async () => {
      this.isSubmitting.set(true);
      try {
        const model = this.passwordModel();
        const response = await this.authService.changePassword({
          currentPassword: model.currentPassword,
          newPassword: model.newPassword,
          confirmPassword: model.confirmPassword,
        });

        this.passwordModel.set({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        this.passwordForm().reset();
        this.notifications.success(
          response.message || 'Password changed successfully.',
        );
      } catch (err: unknown) {
        this.apiError.set(this.authService.getErrorMessage(err));
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }
}
