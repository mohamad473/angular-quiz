import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  ViewChild,
} from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe, NgIf } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';

import { UsersService } from '../../core/services/users.service';
import { ReqResUser } from '../../core/models/reqres.models';

/**
 * ViewModel states for the header instant-search dropdown.
 * These states are mutually exclusive and map directly to UI rendering.
 */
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

  // Used to detect outside clicks for closing the search / dropdown.
  @ViewChild('searchRoot', { static: true })
  searchRoot!: ElementRef<HTMLElement>;

  // Used to programmatically focus the input when expanding the search.
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  // serach is numeric-only (user ID), but stored as string for input handling.
  searchControl = new FormControl<string>('', { nonNullable: true });

  dropdownOpen = false;
  isSearchExpanded = false;

  // Preserved when navigating to user details from search results.
  private currentPage = 1;

  /**
   * Reactive ViewModel stream for dropdown rendering.
   * - Debounces user input
   * - Validates numeric ID
   * - Cancels previous requests via switchMap
   * - Emits explicit UI states
   */
  vm$ = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.value),
    map((raw) => raw.trim()),
    debounceTime(300),
    distinctUntilChanged(),
    // Parse and validate numeric ID
    map((val) => {
      const id = Number(val);
      const valid = Number.isFinite(id) && id > 0 && Number.isInteger(id);
      return { val, id: valid ? id : null };
    }),
    switchMap(({ val, id }) => {
      // Close dropdown immediately when input is empty
      if (!val) {
        this.dropdownOpen = false;
      } else {
        this.dropdownOpen = true;
      }
      // Idle state (empty input)
      if (!val) {
        return of<SearchVm>({
          state: 'idle',
          id: null,
          user: null,
          message: null,
        });
      }
      // Typing state (non-numeric or invalid ID)
      if (!id) {
        return of<SearchVm>({
          state: 'typing',
          id: null,
          user: null,
          message: null,
        });
      }

      // Valid ID: fetch user
      this.dropdownOpen = true;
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
        // Treat 404 as "not found" instead of an error
        catchError((err) => {
          if (err?.status === 404) {
            return of<SearchVm>({
              state: 'notfound',
              id,
              user: null,
              message: `No user found with ID ${id}.`,
            });
          }
          // Any other error is treated as a generic failure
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
    /**
     * Track current list page from query params
     * This ensures navigation from search → details → back and preserves pagination context
     */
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

  /**
   * Utility to format full name from user object.
   * @param u User object with first_name and last_name
   * @returns Full name string
   */
  fullName(u: { first_name: string; last_name: string }): string {
    return `${u.first_name} ${u.last_name}`;
  }

  /**
   * Opens dropdown only if there is existing input.
   * @returns void
   */
  onFocus(): void {
    if (this.searchControl.value) {
      this.dropdownOpen = true;
      return;
    }
    this.dropdownOpen = false;
  }

  /**
   * Uses a short delay to allow dropdown clicks
   * mousedown handlers prevent premature blur cancellation.
   */
  onBlur(): void {
    setTimeout(() => {
      if (!this.searchControl.value) {
        this.closeSearch();
      } else {
        this.dropdownOpen = false;
      }
    }, 120);
  }

  /** Clears search input and closes dropdown */
  clear(): void {
    this.searchControl.setValue('');
    this.dropdownOpen = false;
  }

  /**
   * Navigate to user details page while preserving list page context.
   * @param id User ID
   */
  openUser(id: number): void {
    this.router.navigate(['/users', id], {
      queryParams: { page: this.currentPage },
    });
    this.dropdownOpen = false;
  }

  /**
   * Expands the search input from icon-only state
   */
  openSearch(): void {
    this.isSearchExpanded = true;
    this.dropdownOpen = false;

    // Focus after animation frame
    setTimeout(() => {
      this.searchInput?.nativeElement.focus();
    }, 0);
  }

  /**
   * Collapses the search back to icon-only state
   * and resets input + dropdown.
   */
  closeSearch(): void {
    this.isSearchExpanded = false;
    this.dropdownOpen = false;
    this.searchControl.setValue('');
  }

  // Closes the search entirely when clicking outside the search container.
  @HostListener('document:mousedown', ['$event'])
  onDocumentMouseDown(event: MouseEvent): void {
    if (!this.isSearchExpanded) return;

    const target = event.target as Node;
    if (!this.searchRoot.nativeElement.contains(target)) {
      this.closeSearch();
    }
  }
}
