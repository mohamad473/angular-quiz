import {
  HttpEvent,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { HttpCacheStore } from './http-cache.store';

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ENTRIES = 100; // prevent unbounded growth

function cacheKey(req: HttpRequest<unknown>): string {
  // includes query params for list pages
  return req.urlWithParams;
}

function shouldCache(req: HttpRequest<unknown>): boolean {
  if (req.method !== 'GET') return false;

  // Cache only reqres endpoints (avoid caching other APIs unintentionally)
  if (!req.url.includes('reqres.in/api/users')) return false;

  // If you ever want opt-out:
  // if (req.headers.has('x-skip-cache')) return false;

  return true;
}

export const cacheInterceptor: HttpInterceptorFn = (
  req,
  next,
): Observable<HttpEvent<unknown>> => {
  const store = inject(HttpCacheStore);

  if (!shouldCache(req)) {
    return next(req);
  }

  const key = cacheKey(req);
  const cached = store.get(key);

  // Cache HIT: return immediately (short-circuits other interceptors if placed first)
  if (cached) {
    return of(cached);
  }

  // Cache MISS: continue and store HttpResponse
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        store.set(key, event, DEFAULT_TTL_MS);
        store.prune(MAX_ENTRIES);
      }
    }),
  );
};
