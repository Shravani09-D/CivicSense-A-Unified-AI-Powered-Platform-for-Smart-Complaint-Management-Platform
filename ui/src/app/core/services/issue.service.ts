import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AiSuggestion {
  issueType: string;
  riskLevel: string;
  securityMeasures: string[];
  adminNote: string;
}

export interface AddComplaintResponse {
  message: string;
  complaintId: number;
  aiSuggestion: AiSuggestion | null;
}

@Injectable({
  providedIn: 'root'
})
export class IssueService {
  private API_URL = 'https://localhost:44362/api/complaint';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  createComplaint(data: FormData): Observable<AddComplaintResponse> {
    return this.http.post<AddComplaintResponse>(
      `${this.API_URL}/add`,
      data,
      { headers: this.getHeaders() }
    );
  }

  getMyComplaints(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.API_URL}/my`,
      { headers: this.getHeaders() }
    );
  }
}