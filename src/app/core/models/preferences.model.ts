export type ThemeMode = 'light' | 'dark';
export type UiDensity = 'compact' | 'normal' | 'spacious';
export type DateFormatPreference = 'dd MMM yyyy' | 'yyyy-MM-dd' | 'dd/MM/yyyy';

export interface UserPreferences {
  theme: ThemeMode;
  density: UiDensity;
  dateFormat: DateFormatPreference;
}
