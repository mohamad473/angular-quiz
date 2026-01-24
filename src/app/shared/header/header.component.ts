import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
} from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe, NgIf } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';

import { UsersService } from '../../core/services/users.service';
import { ReqResUser } from '../../core/models/reqres.models';

type SearchVm =
  | { state: 'idle'; id: number | null; user: null; message: null }
  | { state: 'typing'; id: number | null; user: null; message: null }
  | { state: 'loading'; id: number; user: null; message: null }
  | { state: 'found'; id: number; user: ReqResUser; message: null }
  | { state: 'notfound'; id: number; user: null; message: string }
  | { state: 'error'; id: number; user: null; message: string };

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, NgIf, AsyncPipe],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private usersService = inject(UsersService);
  private destroyRef = inject(DestroyRef);

  searchControl = new FormControl<string>('', { nonNullable: true });

  dropdownOpen = false;

  // We track latest list page so navigation preserves it
  private currentPage = 1;

  // VM stream for dropdown
  vm$ = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.value),
    map((raw) => raw.trim()),
    tap((val) => {
      console.log('Search input:', val);
      // When empty, revert to idle and close dropdown
      if (!val) {
        // keep dropdown state, but show idle
      }
    }),
    debounceTime(300),
    distinctUntilChanged(),
    map((val) => {
      // Parse numeric ID
      const id = Number(val);
      const valid = Number.isFinite(id) && id > 0 && Number.isInteger(id);
      return { val, id: valid ? id : null };
    }),
    switchMap(({ val, id }) => {
      console.log('Searching for ID:', id);
      if (!val) {
        return of<SearchVm>({
          state: 'idle',
          id: null,
          user: null,
          message: null,
        });
      }

      if (!id) {
        return of<SearchVm>({
          state: 'typing',
          id: null,
          user: null,
          message: null,
        });
      }

      return this.usersService.searchUserById(id).pipe(
        map(
          (res) =>
            ({ state: 'found', id, user: res.data, message: null }) as SearchVm,
        ),
        startWith({
          state: 'loading',
          id,
          user: null,
          message: null,
        } as SearchVm),
        catchError((err) => {
          if (err?.status === 404) {
            return of<SearchVm>({
              state: 'notfound',
              id,
              user: null,
              message: `No user found with ID ${id}.`,
            });
          }
          return of<SearchVm>({
            state: 'error',
            id,
            user: null,
            message: 'Search failed. Please try again.',
          });
        }),
      );
    }),
    takeUntilDestroyed(this.destroyRef),
  );

  constructor() {
    // Track current page from URL so we can preserve it when navigating
    this.route.queryParamMap
      .pipe(
        map((pm) => {
          const raw = pm.get('page');
          const n = raw ? Number(raw) : 1;
          return Number.isFinite(n) && n > 0 ? n : 1;
        }),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((p) => (this.currentPage = p));
  }

  fullName(u: { first_name: string; last_name: string }): string {
    return `${u.first_name} ${u.last_name}`;
  }

  onFocus(): void {
    // Open dropdown on focus if there is input (or show typing helper)
    this.dropdownOpen = true;
  }

  onBlur(): void {
    // Close dropdown on blur, but allow click on dropdown items:
    // we preventDefault on mousedown in dropdown items, so blur occurs after click
    // Still close after a tiny delay to avoid flicker.
    setTimeout(() => (this.dropdownOpen = false), 120);
  }

  closeDropdown(): void {
    this.dropdownOpen = false;
  }

  clear(): void {
    this.searchControl.setValue('');
    this.dropdownOpen = false;
  }

  openUser(id: number): void {
    // Preserve page query param if present
    this.router.navigate(['/users', id], {
      queryParams: { page: this.currentPage },
    });
    this.dropdownOpen = false;
  }
}
