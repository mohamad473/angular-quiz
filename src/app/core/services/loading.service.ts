import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pendingCountSubject = new BehaviorSubject<number>(0);

  /** Emits the number of pending HTTP requests. */
  readonly pendingCount$: Observable<number> =
    this.pendingCountSubject.asObservable();

  /** Emits true when there is at least 1 pending request. */
  readonly isLoading$: Observable<boolean> = this.pendingCount$.pipe(
    map((n) => n > 0),
    distinctUntilChanged(),
  );

  increment(): void {
    this.pendingCountSubject.next(this.pendingCountSubject.value + 1);
  }

  decrement(): void {
    const next = Math.max(0, this.pendingCountSubject.value - 1);
    this.pendingCountSubject.next(next);
  }
}
