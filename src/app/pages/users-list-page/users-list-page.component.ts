import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';

@Component({
  templateUrl: './users-list-page.component.html',
  styleUrls: ['./users-list-page.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersListPageComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
