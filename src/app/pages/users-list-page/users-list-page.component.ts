import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-users-list-page',
  templateUrl: './users-list-page.component.html',
  styleUrls: ['./users-list-page.component.scss'],
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersListPageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Using a computed getter
  page = computed(() => {
    const raw = this.route.snapshot.queryParamMap.get('page');
    const num = raw ? Number(raw) : 1;
    return Number.isFinite(num) && num > 0 ? num : 1;
  });

  // TODO: switch to reactive queryParamMap stream
  //TODO:  fetch users based on page changes.
}
