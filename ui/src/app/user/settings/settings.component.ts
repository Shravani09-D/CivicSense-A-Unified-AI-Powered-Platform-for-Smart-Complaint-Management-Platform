import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

type SettingsTab = 'appearance' | 'notifications' | 'security';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  activeTab: SettingsTab = 'appearance';

  theme: 'light' | 'dark' = 'light';
  fontSize: 'small' | 'medium' | 'large' = 'medium';

  emailAlerts = true;
  highPriorityAlerts = true;
  complaintUpdates = false;

  twoFactorAuth = false;
  loginAlerts = true;

  ngOnInit(): void {
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) {
      this.theme = savedTheme;
      this.applyTheme(savedTheme);
    }
  }

  setTab(tab: SettingsTab): void {
    this.activeTab = tab;
  }

  setTheme(theme: 'light' | 'dark'): void {
    this.theme = theme;
    this.applyTheme(theme);
    localStorage.setItem('theme', theme);
  }

  applyTheme(theme: 'light' | 'dark'): void {
    const body = document.body;

    if (theme === 'dark') {
      body.classList.add('dark-theme');
    } else {
      body.classList.remove('dark-theme');
    }
  }

  setFontSize(size: 'small' | 'medium' | 'large'): void {
    this.fontSize = size;
    document.body.classList.remove('font-small', 'font-medium', 'font-large');
    document.body.classList.add(`font-${size}`);
  }

  saveAppearance(): void {
    alert('Appearance settings saved successfully');
  }

  saveNotifications(): void {
    alert('Notification preferences saved successfully');
  }

  saveSecurity(): void {
    alert('Security settings saved successfully');
  }
}