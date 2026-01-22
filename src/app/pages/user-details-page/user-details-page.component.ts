import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-user-details-page',
  templateUrl: './user-details-page.component.html',
  styleUrls: ['./user-details-page.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDetailsPageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id = computed(() => this.route.snapshot.paramMap.get('id') ?? '');
  page = computed(() => {
    const raw = this.route.snapshot.queryParamMap.get('page');
    const num = raw ? Number(raw) : 1;
    return Number.isFinite(num) && num > 0 ? num : 1;
  });

  goBack(): void {
    // Deterministic back: return to list using page query param if present
    this.router.navigate(['/users'], { queryParams: { page: this.page() } });
  }
}
