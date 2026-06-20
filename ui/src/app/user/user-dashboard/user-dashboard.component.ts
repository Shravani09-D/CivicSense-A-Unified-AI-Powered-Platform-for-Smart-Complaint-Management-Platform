import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DashboardData, UserDashboardService } from '../../core/services/dashboard.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css'],
  imports: [CommonModule, RouterModule]
})
export class UserDashboardComponent implements OnInit {

  dashboard: DashboardData = {
    totalReports: 0,
    pendingReports: 0,
    resolvedReports: 0,
    progressReports: 0,
    reports: []
  };
  chart: any;

  constructor(
    private dashboardService: UserDashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
  this.dashboardService.getUserDashboardData().subscribe({
    next: (data) => {
      console.log('Dashboard Data:', data);

      this.dashboard = {
        totalReports: data.totalReports ?? 0,
        pendingReports: data.pendingReports ?? 0,
        resolvedReports: data.resolvedReports ?? 0,
        progressReports: data.progressReports ?? 0,
        reports: data.reports ?? []
      };

      this.cdr.detectChanges();

      setTimeout(() => {
        this.createChart();
      }, 0);
    },
    error: (err) => {
      console.error('Error loading dashboard:', err);
    }
  });
}
  createChart(): void {

    const canvas = document.getElementById('complaintChart') as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Pending', 'Resolved', 'In Progress'],
        datasets: [
          {
            data: [
              this.dashboard.pendingReports,
              this.dashboard.resolvedReports,
              this.dashboard.progressReports
            ],
            backgroundColor: [
              '#f59e0b',
              '#10b981',
              '#3b82f6'
            ],
            borderWidth: 2,
            borderColor: '#ffffff'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              font: {
                size: 13
              }
            }
          }
        }
      }
    });
  }
}