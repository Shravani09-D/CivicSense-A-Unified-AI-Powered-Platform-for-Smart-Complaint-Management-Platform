import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Report {
  id: number;
  title: string;
  status: string;
  severity?: number;
  area?: string;
  complaintDate?: string;
}

export interface DashboardData {
  totalReports: number;
  pendingReports: number;
  resolvedReports: number;
  progressReports: number;
  reports: Report[];
  totalUsers?: number;
  highPriority?: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserDashboardService {
  private baseUrl = 'https://localhost:44362/api/dashboard';

  constructor(private http: HttpClient) {}

  getAdminDashboardData(): Observable<DashboardData> {
    return this.http.get<any>(`${this.baseUrl}/stats`).pipe(
      map(data => ({
        totalReports: data.totalReports ?? 0,
        pendingReports: data.pendingReports ?? 0,
        resolvedReports: data.resolvedReports ?? 0,
        progressReports: data.progressReports ?? 0,
        totalUsers: data.totalUsers ?? 0,
        highPriority: data.highPriority ?? 0,
        reports: data.reports ?? []
      }))
    );
  }

  getUserDashboardData(): Observable<DashboardData> {
    return this.http.get<any>(`${this.baseUrl}/user-stats`).pipe(
      map(data => ({
        totalReports: data.totalReports ?? 0,
        pendingReports: data.pendingReports ?? 0,
        resolvedReports: data.resolvedReports ?? 0,
        progressReports: data.progressReports ?? 0,
        reports: (data.reports ?? []).map((r: any) => ({
          id: r.complaintId,
          title: r.complaintType,
          status: r.status,
          severity: r.severity,
          area: r.area,
          complaintDate: r.createdAt
        }))
      }))
    );
  }
}