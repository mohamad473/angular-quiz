import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ReqResSingleUserResponse,
  ReqResUsersPageResponse,
} from '../models/reqres.models';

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

  getUserById(id: number): Observable<ReqResSingleUserResponse> {
    return this.http.get<ReqResSingleUserResponse>(
      `${this.baseUrl}/users/${id}`,
    );
  }

  searchUserById(id: number) {
    return this.getUserById(id);
  }
}
