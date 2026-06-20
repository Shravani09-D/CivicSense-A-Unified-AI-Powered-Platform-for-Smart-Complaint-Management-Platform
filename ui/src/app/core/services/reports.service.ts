import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ComplaintRecord {
  complaintId: number;
  area: string;
  complaintType: string;
  severity: number;
  status: string;
  complaintDate: string;
  userId: number;
  userName: string | null;
}

export interface ReportsResponse {
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  records: ComplaintRecord[];
}

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private apiUrl = 'https://localhost:44362/api/reports';

  constructor(private http: HttpClient) {}

  getReports(): Observable<ReportsResponse> {
    return this.http.get<ReportsResponse>(this.apiUrl);
  }
}