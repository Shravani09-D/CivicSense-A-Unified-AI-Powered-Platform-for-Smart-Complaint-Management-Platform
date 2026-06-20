import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ChangeDetectorRef,
  ViewChild,
  ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('trendChartCanvas') trendChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('statusChartCanvas') statusChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('areaChartCanvas') areaChartRef!: ElementRef<HTMLCanvasElement>;

  totalComplaints = 0;
  pendingComplaints = 0;
  resolvedComplaints = 0;
  progressComplaints = 0;
  totalUsers = 0;
  highPriority = 0;

  recentComplaints: any[] = [];

  trendLabels: string[] = [];
  trendValues: number[] = [];

  areaLabels: string[] = [];
  areaValues: number[] = [];

  trendChart: Chart | null = null;
  statusChart: Chart | null = null;
  areaChart: Chart | null = null;

  stressData: any = null;
  isStressLoading = false;
  stressError = '';

  searchArea = '';
  areas: string[] = [];
  filteredAreas: string[] = [];

  private viewInitialized = false;
  private dashboardDataLoaded = false;

  constructor(
    private http: HttpClient,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    this.viewInitialized = true;
    this.tryRenderCharts();
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  loadDashboardData(): void {
    this.http.get<any>('https://localhost:44362/api/dashboard/stats').subscribe({
      next: (data) => {
        console.log('Dashboard API Response:', data);

        this.totalComplaints = data.totalReports || 0;
        this.pendingComplaints = data.pendingReports || 0;
        this.resolvedComplaints = data.resolvedReports || 0;
        this.progressComplaints = data.progressReports || 0;
        this.totalUsers = data.totalUsers || 0;
        this.highPriority = data.highPriority || 0;

        const recentData =
          data.recentComplaints ||
          data.recentReports ||
          data.latestComplaints ||
          [];

        this.recentComplaints = recentData
        .slice(0, 10)
        .map((x: any) => ({
          id: x.id ?? x.complaintId,
          user: x.user ?? x.userName ?? 'Unknown',
          category: x.category ?? x.title ?? x.complaintType ?? '-',
          area: x.area ?? x.areaName ?? '-',
          priority: x.priority ?? x.severity ?? 'Low',
          status: x.status ?? x.complaintStatus ?? '-',
          date: x.date ?? x.createdAt ?? x.complaintDate ?? '-'
        }));

        const areaData = data.wardData || data.areaData || [];

        this.areaLabels = areaData.length
          ? areaData.map((x: any) => x.area ?? x.name ?? 'Unknown')
          : ['No Data'];

        this.areaValues = areaData.length
          ? areaData.map((x: any) => x.count ?? x.total ?? 0)
          : [0];

        this.trendLabels = data.trendData?.length
          ? data.trendData.map((x: any) => x.day)
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

        this.trendValues = data.trendData?.length
          ? data.trendData.map((x: any) => x.count)
          : [0, 0, 0, 0, 0, 0, 0];

        console.log('Recent Complaints Final:', this.recentComplaints);
        console.log('Area Labels Final:', this.areaLabels);
        console.log('Area Values Final:', this.areaValues);
        console.log('Trend Labels Final:', this.trendLabels);
        console.log('Trend Values Final:', this.trendValues);

        this.dashboardDataLoaded = true;
        this.cd.detectChanges();

        this.tryRenderCharts();
        this.loadAreas();
      },
      error: (err) => {
        console.error('Error loading dashboard data:', err);
      }
    });
  }

  tryRenderCharts(): void {
    if (!this.viewInitialized || !this.dashboardDataLoaded) {
      return;
    }

    this.loadTrendChart();
    this.loadStatusChart();
    this.loadAreaChart();
  }

  destroyCharts(): void {
    if (this.trendChart) {
      this.trendChart.destroy();
      this.trendChart = null;
    }

    if (this.statusChart) {
      this.statusChart.destroy();
      this.statusChart = null;
    }

    if (this.areaChart) {
      this.areaChart.destroy();
      this.areaChart = null;
    }
  }

  filterAreas(): void {
    const search = this.searchArea.toLowerCase().trim();

    this.filteredAreas = this.areas.filter(area =>
      area.toLowerCase().includes(search)
    );
  }

  predictSelectedArea(): void {
  const typedArea = this.searchArea.trim();

  if (!typedArea) {
    this.stressData = null;
    this.stressError = 'Please enter an area';
    return;
  }

  const matchedArea = this.areas.find(
    area => area.toLowerCase() === typedArea.toLowerCase()
  );

  if (!matchedArea) {
    this.stressData = null;
    this.stressError = 'Area not found in database';
    return;
  }

  this.isStressLoading = true;
  this.stressError = '';
  this.stressData = null;

  this.http.get<any>(`https://localhost:44362/api/AreaStatus/ward-stats/${encodeURIComponent(matchedArea)}`)
    .subscribe({
      next: (wardStats) => {
        console.log('Ward stats:', wardStats);

        const requestBody = {
          area: wardStats.area,
          totalComplaints: wardStats.totalComplaints,
          avgSeverity: wardStats.avgSeverity,
          highSeverityCount: wardStats.highSeverityCount,
          pendingCount: wardStats.pendingCount,
          resolvedCount: wardStats.resolvedCount,
          recentCount: wardStats.recentCount
        };

        console.log('Sending AI request:', requestBody);

        this.http.post<any>('https://localhost:44362/api/Stress/predict', requestBody)
          .subscribe({
            next: (res) => { 
              console.log('AI response:', res);
              this.stressData = res;
              this.isStressLoading = false;
              this.stressError = '';
              this.cd.detectChanges();
            },
            error: (err) => {
              console.error('Stress prediction error:', err);
              this.stressData = null;
              this.stressError = 'Failed to load AI stress prediction';
              this.isStressLoading = false;
              this.cd.detectChanges();
            }
          });
      },
      error: (err) => {
        console.error('Ward stats error:', err);
        this.stressData = null;
        this.stressError = 'Failed to load ward statistics';
        this.isStressLoading = false;
        this.cd.detectChanges();
      }
    });
}

  calculateAverageSeverity(): number {
    if (!this.recentComplaints || this.recentComplaints.length === 0) {
      return 2.5;
    }

    const severityMap: { [key: string]: number } = {
      low: 1,
      medium: 3,
      high: 5
    };

    const severityValues = this.recentComplaints.map((x: any) => {
      const value = x.severity ?? x.priority ?? '';
      if (typeof value === 'number') return value;

      const text = String(value).toLowerCase().trim();
      return severityMap[text] || 2;
    });

    const total = severityValues.reduce((sum: number, val: number) => sum + val, 0);
    return +(total / severityValues.length).toFixed(1);
  }

  loadTrendChart(): void {
    if (!this.trendChartRef) return;

    if (this.trendChart) {
      this.trendChart.destroy();
    }

    this.trendChart = new Chart(this.trendChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: this.trendLabels,
        datasets: [
          {
            label: 'Complaints Trend',
            data: this.trendValues,
            tension: 0.35,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  loadStatusChart(): void {
    if (!this.statusChartRef) return;

    if (this.statusChart) {
      this.statusChart.destroy();
    }

    this.statusChart = new Chart(this.statusChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Pending', 'Resolved', 'In Progress'],
        datasets: [
          {
            data: [
              this.pendingComplaints,
              this.resolvedComplaints,
              this.progressComplaints
            ]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  loadAreaChart(): void {
    if (!this.areaChartRef) return;

    if (this.areaChart) {
      this.areaChart.destroy();
    }

    this.areaChart = new Chart(this.areaChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: this.areaLabels,
        datasets: [
          {
            label: 'Complaints',
            data: this.areaValues
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  loadAreas(): void {
    this.http.get<any[]>('https://localhost:44362/api/AreaStatus').subscribe({
      next: (data) => {
        this.areas = data.map(x => x.name);
        this.filteredAreas = [...this.areas];
        console.log('Areas from DB:', this.areas);
      },
      error: (err) => {
        console.error('Error loading areas:', err);
      }
    });
  }
}