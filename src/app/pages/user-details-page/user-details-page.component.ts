import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AsyncPipe, NgIf } from '@angular/common';
import {
  catchError,
  distinctUntilChanged,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
} from 'rxjs';

import { UsersService } from '../../core/services/users.service';
import { ReqResSingleUserResponse } from '../../core/models/reqres.models';

type DetailsVm =
  | {
      loading: true;
      error: false;
      notFound: false;
      data: null;
      page: number;
      id: number | null;
    }
  | {
      loading: false;
      error: true;
      notFound: false;
      data: null;
      page: number;
      id: number | null;
    }
  | {
      loading: false;
      error: false;
      notFound: true;
      data: null;
      page: number;
      id: number | null;
    }
  | {
      loading: false;
      error: false;
      notFound: false;
      data: ReqResSingleUserResponse;
      page: number;
      id: number;
    };

@Component({
  selector: 'app-user-details-page',
  templateUrl: './user-details-page.component.html',
  styleUrls: ['./user-details-page.component.scss'],
  imports: [NgIf, AsyncPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDetailsPageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private usersService = inject(UsersService);

  /**
   * Back button should preserve the page query param.
   * We'll store the latest page in a local field so the top back button works
   * even before vm$ emits (first paint).
   */
  vmPageFromSnapshot = 1;

  private page$ = this.route.queryParamMap.pipe(
    map((pm) => {
      const raw = pm.get('page');
      const n = raw ? Number(raw) : 1;
      return Number.isFinite(n) && n > 0 ? n : 1;
    }),
    distinctUntilChanged(),
  );

  private id$ = this.route.paramMap.pipe(
    map((pm) => {
      const raw = pm.get('id');
      const n = raw ? Number(raw) : NaN;
      return Number.isFinite(n) && n > 0 ? n : null;
    }),
    distinctUntilChanged(),
  );

  vm$ = this.page$.pipe(
    switchMap((page) =>
      this.id$.pipe(
        switchMap((id) => {
          if (!id) {
            return of<DetailsVm>({
              loading: false,
              error: false,
              notFound: true,
              data: null,
              page,
              id: null,
            });
          }

          return this.usersService.getUserById(id).pipe(
            map(
              (data): DetailsVm => ({
                loading: false,
                error: false,
                notFound: false,
                data,
                page,
                id,
              }),
            ),
            startWith<DetailsVm>({
              loading: true,
              error: false,
              notFound: false,
              data: null,
              page,
              id,
            }),
            catchError((err) => {
              // ReqRes returns 404 for missing users; treat that as notFound
              if (err?.status === 404) {
                return of<DetailsVm>({
                  loading: false,
                  error: false,
                  notFound: true,
                  data: null,
                  page,
                  id,
                });
              }

              return of<DetailsVm>({
                loading: false,
                error: true,
                notFound: false,
                data: null,
                page,
                id,
              });
            }),
          );
        }),
      ),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  fullName(u: { first_name: string; last_name: string }): string {
    return `${u.first_name} ${u.last_name}`;
  }

  goBack(page: number): void {
    this.router.navigate(['/users'], { queryParams: { page } });
  }

  /**
   * Allows template to set vmPageFromSnapshot without extra async logic.
   * Returns true so it can be used in an *ngIf-less ng-container.
   */
  setVmPage(page: number): boolean {
    this.vmPageFromSnapshot = page;
    return true;
  }
}
