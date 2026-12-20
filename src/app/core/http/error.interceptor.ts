import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenService } from '../auth/token.service';
import { ProblemDetails } from '../models/auth.model';
import { SKIP_AUTH, SKIP_ERROR_TOAST } from './http-context.tokens';
import { NotificationService } from './notification.service';

export function extractProblemMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'An unexpected error occurred. Please try again.';
  }

  if (error.status === 0) {
    return 'Unable to reach the server. Check your connection and try again.';
  }

  const body = error.error as ProblemDetails | string | null | undefined;
  if (typeof body === 'string' && body.trim().length > 0) {
    return body;
  }

  if (body && typeof body === 'object') {
    if (body.detail && body.detail.trim().length > 0) {
      return body.detail;
    }
    if (body.errors) {
      const firstFieldErrors = Object.values(body.errors).flat();
      if (firstFieldErrors.length > 0) {
        return firstFieldErrors[0];
      }
    }
    if (body.title && body.title.trim().length > 0) {
      return body.title;
    }
  }

  if (error.status === 401) {
    return 'Invalid credentials or expired session.';
  }
  if (error.status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (error.status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  return error.message || `Request failed (${error.status}).`;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        const skipAuth = req.context.get(SKIP_AUTH);
        const skipToast = req.context.get(SKIP_ERROR_TOAST);

        if (err.status === 401 && !skipAuth) {
          tokenService.clear();
          if (!router.url.startsWith('/login')) {
            void router.navigate(['/login'], {
              queryParams: { reason: 'session-expired' },
            });
          }
        }

        if (!skipToast) {
          notifications.error(extractProblemMessage(err));
        }
      }

      return throwError(() => err);
    }),
  );
};
