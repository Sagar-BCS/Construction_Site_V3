import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, Service, computed, inject, signal } from '@angular/core';
import { AuthUser } from '../models/auth.model';

const TOKEN_STORAGE_KEY = 'buildcore_v3_token';
const EXPIRES_STORAGE_KEY = 'buildcore_v3_expires_at';
const USER_STORAGE_KEY = 'buildcore_v3_user';

interface JwtPayload {
  exp?: number;
  sub?: string;
  email?: string;
  unique_name?: string;
  role?: string;
}

@Service()
export class TokenService {
  private readonly platformId = inject(PLATFORM_ID);

  private readonly tokenState = signal<string | null>(this.readInitialToken());
  private readonly expiresAtState = signal<string | null>(
    this.readInitialItem(EXPIRES_STORAGE_KEY),
  );
  private readonly userState = signal<AuthUser | null>(this.readInitialUser());

  readonly token = this.tokenState.asReadonly();
  readonly expiresAt = this.expiresAtState.asReadonly();
  readonly user = this.userState.asReadonly();

  readonly isAuthenticated = computed(() => {
    const token = this.tokenState();
    const user = this.userState();
    if (!token || !user) {
      return false;
    }
    return !this.isExpired(token, this.expiresAtState());
  });

  setSession(token: string, expiresAt: string, user: AuthUser): void {
    this.tokenState.set(token);
    this.expiresAtState.set(expiresAt);
    this.userState.set(user);

    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        localStorage.setItem(EXPIRES_STORAGE_KEY, expiresAt);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } catch {
        // Storage may be unavailable in private/restricted browser modes.
      }
    }
  }

  clear(): void {
    this.tokenState.set(null);
    this.expiresAtState.set(null);
    this.userState.set(null);

    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(EXPIRES_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
      } catch {
        // Ignore storage errors on cleanup.
      }
    }
  }

  getValidToken(): string | null {
    const token = this.tokenState();
    if (!token) {
      return null;
    }

    if (this.isExpired(token, this.expiresAtState())) {
      this.clear();
      return null;
    }

    return token;
  }

  private isExpired(token: string, expiresAtIso: string | null): boolean {
    if (expiresAtIso) {
      const expiresMs = Date.parse(expiresAtIso);
      if (!Number.isNaN(expiresMs)) {
        return Date.now() >= expiresMs;
      }
    }

    const payload = this.decodePayload(token);
    if (typeof payload?.exp === 'number') {
      return Date.now() >= payload.exp * 1000;
    }

    return false;
  }

  private decodePayload(token: string): JwtPayload | null {
    try {
      const segments = token.split('.');
      if (segments.length !== 3) {
        return null;
      }
      const base64 = segments[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
      const json = atob(padded);
      return JSON.parse(json) as JwtPayload;
    } catch {
      return null;
    }
  }

  private readInitialToken(): string | null {
    const token = this.readInitialItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return null;
    }

    const expiresAt = this.readInitialItem(EXPIRES_STORAGE_KEY);
    if (this.isExpired(token, expiresAt)) {
      this.removeStorageKeys();
      return null;
    }

    return token;
  }

  private readInitialUser(): AuthUser | null {
    const raw = this.readInitialItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as Partial<AuthUser>;
      if (parsed.id && parsed.email && parsed.role) {
        return {
          id: parsed.id,
          fullName: parsed.fullName ?? parsed.email,
          email: parsed.email,
          role: parsed.role,
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  private readInitialItem(key: string): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private removeStorageKeys(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(EXPIRES_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup failure.
    }
  }
}
