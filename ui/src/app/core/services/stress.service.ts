import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StressService {

  private apiUrl = 'https://localhost:44362/api/StressIndex/dashboard';

  constructor(private http: HttpClient) {}

  getDashboard() {
    return this.http.get<any[]>(this.apiUrl);
  }
}
