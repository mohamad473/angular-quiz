import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { LoadingService } from '../../core/services/loading.service';
import {
  distinctUntilChanged,
  map,
  startWith,
  switchMap,
} from 'rxjs/operators';
import { of, timer } from 'rxjs';

@Component({
  selector: 'app-loading-bar',
  templateUrl: './loading-bar.component.html',
  styleUrls: ['./loading-bar.component.scss'],
  imports: [AsyncPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingBarComponent {
  private loading = inject(LoadingService);

  show$ = this.loading.pendingCount$.pipe(
    map((n) => n > 0),
    distinctUntilChanged(),
    switchMap((isLoading) => {
      if (!isLoading) return of(false);
      // delay showing to avoid flicker
      return timer(150).pipe(map(() => true));
    }),
    startWith(false),
  );
}
