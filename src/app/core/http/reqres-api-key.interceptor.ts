import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const reqresApiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  // Only attach for reqres.in requests
  if (!req.url.includes('reqres.in')) return next(req);

  // Avoid sending empty header values
  const key = (environment.reqresApiKey || '').trim();
  if (!key) return next(req);

  return next(
    req.clone({
      setHeaders: {
        'x-api-key': key,
      },
    }),
  );
};
