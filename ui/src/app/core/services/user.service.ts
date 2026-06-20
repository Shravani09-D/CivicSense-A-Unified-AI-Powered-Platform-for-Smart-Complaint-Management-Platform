import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AppUser {
  userId: number;
  name: string;
  email: string;
  phone: string;
  complaints: number;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = 'https://localhost:44362/api/User';

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<AppUser[]> {
    return this.http.get<AppUser[]>(this.baseUrl);
  }

  blockUser(id: number) {
  return this.http.put(`${this.baseUrl}/block/${id}`, {});
}

unblockUser(id: number) {
  return this.http.put(`${this.baseUrl}/unblock/${id}`, {});
}
}