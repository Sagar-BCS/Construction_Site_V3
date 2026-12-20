import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { SKIP_AUTH } from '../http/http-context.tokens';
import { TokenService } from './token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_AUTH)) {
    return next(req);
  }

  const baseUrl = environment.apiBaseUrl.replace(/\/+$/, '');
  const isApiCall = req.url.startsWith('/api/') || (baseUrl.length > 0 && req.url.startsWith(baseUrl));
  if (!isApiCall) {
    return next(req);
  }

  const token = inject(TokenService).getValidToken();
  if (!token) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
};
