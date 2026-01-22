import { Routes } from '@angular/router';
import { UsersListPageComponent } from './pages/users-list-page/users-list-page.component';
import { UserDetailsPageComponent } from './pages/user-details-page/user-details-page.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'users',
  },
  {
    path: 'users',
    component: UsersListPageComponent,
  },
  {
    path: 'users/:id',
    component: UserDetailsPageComponent,
  },
  {
    path: '**',
    redirectTo: 'users',
  },
];
