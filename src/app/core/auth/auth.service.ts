import { HttpContext } from '@angular/common/http';
import { Service, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../http/api.service';
import { extractProblemMessage } from '../http/error.interceptor';
import { SKIP_AUTH, SKIP_ERROR_TOAST } from '../http/http-context.tokens';
import {
  ChangePasswordRequest,
  ChangePasswordResponse,
  LoginRequest,
  LoginResponse,
} from '../models/auth.model';
import { TokenService } from './token.service';

@Service()
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);

  readonly currentUser = this.tokenService.user;
  readonly isAuthenticated = this.tokenService.isAuthenticated;
  readonly userRole = computed(() => this.tokenService.user()?.role ?? '');

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const context = new HttpContext()
      .set(SKIP_AUTH, true)
      .set(SKIP_ERROR_TOAST, true);

    const response = await firstValueFrom(
      this.api.post<LoginResponse, LoginRequest>(
        '/api/v2/auth/login',
        credentials,
        { context },
      ),
    );

    this.tokenService.setSession(
      response.token,
      response.expiresAt,
      response.user,
    );

    return response;
  }

  async changePassword(
    request: ChangePasswordRequest,
  ): Promise<ChangePasswordResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.post<ChangePasswordResponse, ChangePasswordRequest>(
        '/api/v2/auth/change-password',
        request,
        { context },
      ),
    );
  }

  logout(redirectToLogin = true): void {
    this.tokenService.clear();
    if (redirectToLogin) {
      void this.router.navigate(['/login']);
    }
  }

  hasAnyRole(allowedRoles: readonly string[]): boolean {
    if (allowedRoles.length === 0) {
      return true;
    }
    const role = this.userRole();
    return role.length > 0 && allowedRoles.includes(role);
  }

  getErrorMessage(error: unknown): string {
    return extractProblemMessage(error);
  }
}
