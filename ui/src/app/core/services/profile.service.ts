import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { profile } from '../../user/models/profile';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = 'https://localhost:44362/api/profile';

  constructor(private http: HttpClient) {}

  getMyProfile(): Observable<profile> {
    return this.http.get<profile>(`${this.apiUrl}/me`);
  }

  deleteMyAccount() {
    return this.http.delete(`${this.apiUrl}/delete`);
  }
}