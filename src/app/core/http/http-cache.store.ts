import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';

type CacheEntry = {
  expiry: number; // epoch ms
  response: HttpResponse<unknown>;
};

@Injectable({ providedIn: 'root' })
export class HttpCacheStore {
  private readonly cache = new Map<string, CacheEntry>();

  get(key: string): HttpResponse<unknown> | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    // Return a clone to avoid accidental mutation side-effects.
    return entry.response.clone();
  }

  set(key: string, response: HttpResponse<unknown>, ttlMs: number): void {
    const expiry = Date.now() + ttlMs;
    this.cache.set(key, { expiry, response: response.clone() });
  }

  clear(): void {
    this.cache.clear();
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  prune(maxEntries: number): void {
    if (this.cache.size <= maxEntries) return;

    // Simple pruning strategy: delete oldest-expiring entries first.
    const entries = Array.from(this.cache.entries());
    entries.sort((a, b) => a[1].expiry - b[1].expiry);

    const toRemove = this.cache.size - maxEntries;
    for (let i = 0; i < toRemove; i++) {
      this.cache.delete(entries[i][0]);
    }
  }
}
