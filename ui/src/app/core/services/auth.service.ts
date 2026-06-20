import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Observable, tap } from 'rxjs';

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

@Injectable({
  providedIn: 'root'
})

export class AuthService {

  private baseUrl = 'https://localhost:44362/api/auth';
  private jwtHelper = new JwtHelperService();

  constructor(private http: HttpClient) {}

  // ================= LOGIN =================
  login(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/login`, data).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
      })
    );
  }

  // ================= REGISTER =================
  register(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, data);
  }

  // ================= TOKEN =================
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  private decodeToken(): any {
    const token = this.getToken();
    if (!token) return null;
    return this.jwtHelper.decodeToken(token);
  }

  // ================= USER INFO =================
  getUserName(): string {
    const decoded = this.decodeToken();
    return decoded?.name || '';
  }

  getUserRole(): string {
    const decoded = this.decodeToken();
    return decoded?.role || '';
  }

  getUserId(): number {
    const decoded = this.decodeToken();
    return decoded?.userId ? Number(decoded.userId) : 0;
  }

  // ================= AUTH CHECK =================
  isLoggedIn(): boolean {
    const token = this.getToken();
    return token ? !this.jwtHelper.isTokenExpired(token) : false;
  }

  // ================= LOGOUT =================
  logout(): void {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }

  forgotPassword(data: ForgotPasswordDto): Observable<any> {
    return this.http.post(`${this.baseUrl}/forgot-password`, data);
  }

  resetPassword(data: ResetPasswordDto): Observable<any> {
    return this.http.post(`${this.baseUrl}/reset-password`, data);
  }
}