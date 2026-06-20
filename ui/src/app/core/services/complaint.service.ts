import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface ComplaintFile {
  id: number;
  fileName: string;
  filePath: string;
  fileType: string;
}

export interface Complaint {
  complaintId: number;
  complaintType: string;
  area: string;
  severity: number;
  status: string;
  complaintDate: string;
  userName: string;
  files?: ComplaintFile[];
}

@Injectable({
  providedIn: 'root'
})
export class ComplaintService {
  private baseUrl = 'https://localhost:44362/api/Complaint';

  constructor(private http: HttpClient) {}

  getMyComplaints(): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/my`);
  }

  getAllComplaints(): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(this.baseUrl);
  }

  getComplaintById(id: number): Observable<Complaint> {
    return this.http.get<Complaint>(`${this.baseUrl}/${id}`);
  }

  updateComplaintStatus(id: number, status: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/status/${id}`, { status });
  }
}