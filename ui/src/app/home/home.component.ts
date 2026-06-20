import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  categories = [
    'Complaint Registration',
    'Road, Water & Electricity',
    'Public Stress Monitoring',
    'Fake Complaint Detection',
    'Ward-wise Analysis',
    'Citizen Services',
    'Administrative Monitoring',
    'Reports & Insights'
  ];

  services = [
    {
      title: 'Lodge Civic Complaints',
      desc: 'Citizens can file complaints related to roads, garbage, water supply, street lights, and other civic problems with severity and proof.',
      image: 'assets/images/citizen-report.jpg'
    },
    {
      title: 'AI-Based Stress Analysis',
      desc: 'The system studies complaint frequency, severity, and pending issues to detect area-wise public stress conditions.',
      image: 'assets/images/ai-analysis.jpg'
    },
    {
      title: 'Admin Monitoring Dashboard',
      desc: 'Authorities can monitor complaint status, trends, analytics, and ward conditions through a powerful dashboard.',
      image: 'assets/images/admin-monitoring.jpg'
    }
  ];
}