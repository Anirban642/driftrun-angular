import { HttpInterceptorFn } from '@angular/common/http';

const TOKEN_KEY = 'driftrun_access_token_v1';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (typeof window === 'undefined') return next(req);
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (token && req.url.includes('/api/')) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  return next(req);
};
