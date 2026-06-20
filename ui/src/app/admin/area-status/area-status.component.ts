import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-area-status',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './area-status.component.html',
  styleUrls: ['./area-status.component.css']
})
export class AreaStatusComponent implements OnInit {
  areas: any[] = [];
  areaChart: any;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAreaStatus();
  }

  loadAreaStatus(): void {
    this.http.get<any[]>('https://localhost:44362/api/areastatus').subscribe({
      next: (data) => {
        console.log('Area data:', data);

        this.areas = data || [];
        this.cdr.detectChanges();

        setTimeout(() => {
          this.createChart();
        }, 0);
      },
      error: (err) => {
        console.error('Error loading area status:', err);
        this.cdr.detectChanges();
      }
    });
  }

  createChart(): void {
    const canvas = document.getElementById('areaChart') as HTMLCanvasElement;
    if (!canvas) return;

    if (this.areaChart) {
      this.areaChart.destroy();
    }

    const labels = this.areas.map(a => a.name);
    const complaintsData = this.areas.map(a => a.complaints);

    this.areaChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total Complaints',
            data: complaintsData,
            backgroundColor: [
              '#ef4444',
              '#f59e0b',
              '#22c55e',
              '#3b82f6',
              '#8b5cf6'
            ],
            borderRadius: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }
}