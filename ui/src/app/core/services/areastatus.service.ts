import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AreaStatus {
  name: string;
  complaints: number;
  stress: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class AreaStatusService {

  private apiUrl = 'https://localhost:44362/api/areastatus';
  constructor(private http: HttpClient) {}

  getAreaStatus(): Observable<AreaStatus[]> {
    return this.http.get<AreaStatus[]>(this.apiUrl);
  }
}