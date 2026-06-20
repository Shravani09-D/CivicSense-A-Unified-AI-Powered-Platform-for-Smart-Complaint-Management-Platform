import {
  CommonModule
} from '@angular/common';

import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  ViewChild,
  AfterViewChecked
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ChatbotService } from '../../core/services/chatbot.service';

interface ChatMessage {
  text: string;
  sender: 'user' | 'bot';
  time: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements AfterViewChecked {

  isOpen = false;
  userInput = '';
  isLoading = false;

  @ViewChild('chatContainer') chatContainer!: ElementRef;

  quickReplies: string[] = [
    'How to register complaint?',
    'How to check complaint status?',
    'What is severity?',
    'Complaint categories',
    'Can I upload proof?',
    'Admin help',
    'What is CivicSense?'
  ];

  messages: ChatMessage[] = [
    {
      text: 'Hello! Welcome to CivicSense. How can I help you today?',
      sender: 'bot',
      time: this.getCurrentTime()
    }
  ];

  constructor(
    private chatbotService: ChatbotService,
    private cdr: ChangeDetectorRef
  ) {}

  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }

  closeChat(): void {
    this.isOpen = false;
  }

  // ---------------- MAIN MESSAGE ----------------
  sendMessage(messageOverride?: string): void {

    if (this.isLoading) return;

    const message = (messageOverride ?? this.userInput).trim();

    if (!message) return;

    this.messages.push({
      text: message,
      sender: 'user',
      time: this.getCurrentTime()
    });

    this.userInput = '';

    const typingIndex = this.messages.push({
      text: 'Typing...',
      sender: 'bot',
      time: this.getCurrentTime()
    }) - 1;

    this.isLoading = true;

    this.chatbotService.askBot(message).subscribe({

      next: (response) => {

        this.messages.splice(typingIndex, 1);

        this.messages.push({
          text: response.botReply,
          sender: 'bot',
          time: this.getCurrentTime()
        });

        this.isLoading = false;
      },

      error: () => {

        this.messages.splice(typingIndex, 1);

        this.messages.push({
          text: 'Sorry, chatbot service is currently unavailable.',
          sender: 'bot',
          time: this.getCurrentTime()
        });

        this.isLoading = false;
      }
    });
  }

  // ---------------- QUICK REPLY ----------------
  sendQuickReply(reply: string): void {
    if (this.isLoading) return;

    setTimeout(() => {
      this.sendMessage(reply);
    }, 0);
  }

  // ---------------- AUTO SCROLL ----------------
  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      if (this.chatContainer?.nativeElement) {
        this.chatContainer.nativeElement.scrollTo({
          top: this.chatContainer.nativeElement.scrollHeight,
          behavior: 'smooth'
        });
      }
    } catch (err) {}
  }

  // ---------------- TIME ----------------
  getCurrentTime(): string {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}