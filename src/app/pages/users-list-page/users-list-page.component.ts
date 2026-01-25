import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import {
  map,
  distinctUntilChanged,
  switchMap,
  shareReplay,
  startWith,
  catchError,
  of,
} from 'rxjs';

import { UsersService } from '../../core/services/users.service';
import { ReqResUsersPageResponse } from '../../core/models/reqres.models';
import { UserCardComponent } from '../../shared/user-card/user-card.component';

@Component({
  selector: 'app-users-list-page',
  templateUrl: './users-list-page.component.html',
  styleUrls: ['./users-list-page.component.scss'],
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, UserCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersListPageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private usersService = inject(UsersService);

  // Number of skeleton cards to render while loading
  skeletonArray = Array.from({ length: 6 });

  // Reactive page number from query params
  private page$ = this.route.queryParamMap.pipe(
    map((pm) => {
      const raw = pm.get('page');
      const n = raw ? Number(raw) : 1;
      return Number.isFinite(n) && n > 0 ? n : 1;
    }),
    distinctUntilChanged(),
  );

  // ViewModel: loading + error + data for the current page
  vm$ = this.page$.pipe(
    switchMap((page) =>
      this.usersService.getUsersPage(page).pipe(
        map((data) => ({ loading: false, error: false, data })),
        startWith({
          loading: true,
          error: false,
          data: null as unknown as ReqResUsersPageResponse,
        }),
        catchError(() =>
          of({
            loading: false,
            error: true,
            data: null as unknown as ReqResUsersPageResponse,
          }),
        ),
      ),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  constructor() {}

  /**
   * Navigate to a specific page of users.
   * @param page Page number to navigate to
   */
  goToPage(page: number): void {
    this.router.navigate(['/users'], { queryParams: { page } });
  }

  /**
   * Open user details page.
   * @param id User ID
   * @param page Current page number (for back navigation)
   */
  openUser(id: number, page: number): void {
    this.router.navigate(['/users', id], { queryParams: { page } });
  }
}
