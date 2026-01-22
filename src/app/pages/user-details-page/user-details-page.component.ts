import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';

@Component({
  templateUrl: './user-details-page.component.html',
  styleUrls: ['./user-details-page.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDetailsPageComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
