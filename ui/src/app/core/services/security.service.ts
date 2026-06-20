import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SecurityService {

  private baseUrl = 'https://localhost:44362/api/security';

  constructor(private http: HttpClient) { }

  changePassword(data: any) {
  const token = localStorage.getItem('token');

  return this.http.post(
    `${this.baseUrl}/change-password`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
}
}