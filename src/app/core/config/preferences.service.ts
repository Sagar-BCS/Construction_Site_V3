import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, Service, effect, inject, signal } from '@angular/core';
import {
  DateFormatPreference,
  ThemeMode,
  UiDensity,
  UserPreferences,
} from '../models/preferences.model';

const STORAGE_KEY = 'buildcore_prefs_v3';

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'light',
  density: 'normal',
  dateFormat: 'dd MMM yyyy',
};

@Service()
export class PreferencesService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  private readonly state = signal<UserPreferences>(this.loadInitial());

  readonly theme = signal<ThemeMode>(this.state().theme);
  readonly density = signal<UiDensity>(this.state().density);
  readonly dateFormat = signal<DateFormatPreference>(this.state().dateFormat);

  constructor() {
    effect(() => {
      const currentTheme = this.theme();
      const currentDensity = this.density();
      const currentDateFormat = this.dateFormat();

      if (isPlatformBrowser(this.platformId)) {
        const root = this.document.documentElement;
        root.classList.toggle('dark', currentTheme === 'dark');
        root.setAttribute('data-density', currentDensity);

        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              theme: currentTheme,
              density: currentDensity,
              dateFormat: currentDateFormat,
            } satisfies UserPreferences),
          );
        } catch {
          // Storage may be unavailable in restricted browser contexts.
        }
      }
    });
  }

  toggleTheme(): void {
    this.theme.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  setTheme(theme: ThemeMode): void {
    this.theme.set(theme);
  }

  setDensity(density: UiDensity): void {
    this.density.set(density);
  }

  setDateFormat(dateFormat: DateFormatPreference): void {
    this.dateFormat.set(dateFormat);
  }

  resetDefaults(): void {
    this.theme.set(DEFAULT_USER_PREFERENCES.theme);
    this.density.set(DEFAULT_USER_PREFERENCES.density);
    this.dateFormat.set(DEFAULT_USER_PREFERENCES.dateFormat);
  }

  private loadInitial(): UserPreferences {
    if (!isPlatformBrowser(this.platformId)) {
      return DEFAULT_USER_PREFERENCES;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return DEFAULT_USER_PREFERENCES;
      }

      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        density:
          parsed.density === 'compact' ||
          parsed.density === 'normal' ||
          parsed.density === 'spacious'
            ? parsed.density
            : 'normal',
        dateFormat:
          parsed.dateFormat === 'dd MMM yyyy' ||
          parsed.dateFormat === 'yyyy-MM-dd' ||
          parsed.dateFormat === 'dd-MM-yyyy'
            ? parsed.dateFormat
            : 'dd MMM yyyy',
      };
    } catch {
      return DEFAULT_USER_PREFERENCES;
    }
  }
}
