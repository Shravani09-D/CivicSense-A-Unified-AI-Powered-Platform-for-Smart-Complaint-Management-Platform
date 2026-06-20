import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface ChatbotRequest {
  message: string;
}

export interface ChatbotResponse {
  userMessage: string;
  botReply: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private apiUrl = 'https://localhost:44362/api/Chatbot/ask';

  constructor(private http: HttpClient) {}

  askBot(message: string): Observable<ChatbotResponse> {
    return this.http.post<ChatbotResponse>(this.apiUrl, { message });
  }
}