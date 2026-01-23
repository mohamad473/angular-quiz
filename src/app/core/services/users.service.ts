import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReqResUsersPageResponse } from '../models/reqres.models';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private baseUrl = 'https://reqres.in/api';

  // TODO: Use cashing
  getUsersPage(page: number): Observable<ReqResUsersPageResponse> {
    return this.http.get<ReqResUsersPageResponse>(`${this.baseUrl}/users`, {
      params: { page: String(page) },
    });
  }
}
