import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportsService } from '../../core/services/reports.service';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})

export class ReportsComponent implements OnInit {

  // =========================
  // FILTERS
  // =========================

  selectedPeriod: string = 'This Month';

  selectedDate: string = '';

  selectedMonth: string = '';

  selectedYear: string = '';

  // =========================
  // SUMMARY
  // =========================

  totalComplaints = 0;

  resolvedComplaints = 0;

  pendingComplaints = 0;

  inProgressComplaints = 0;

  // =========================
  // DATA
  // =========================

  records: any[] = [];

  filteredRecords: any[] = [];

  // =========================
  // CHARTS
  // =========================

  trendChart: any;

  statusChart: any;

  categoryChart: any;

  constructor(
    private reportsService: ReportsService,
    private cdr: ChangeDetectorRef
  ) {}

  // =========================
  // INIT
  // =========================

  ngOnInit(): void {

    this.loadReports();
  }

  // =========================
  // LOAD REPORTS
  // =========================

  loadReports(): void {

    this.reportsService.getReports().subscribe({

      next: (data) => {

        this.records = (data.records || []).sort(
          (a: any, b: any) => a.complaintId - b.complaintId
        );

        this.applyFilter();
      },

      error: (err) => {

        console.error('Error loading reports:', err);
      }
    });
  }

  // =========================
  // FILTER CHANGE
  // =========================

  onFilterChange(): void {

    this.applyFilter();
  }

  // =========================
  // APPLY FILTER
  // =========================

  applyFilter(): void {

    const now = new Date();

    this.filteredRecords = this.records.filter(record => {

      const complaintDate = new Date(record.complaintDate);

      // DATE WISE

      if (
        this.selectedPeriod === 'Date Wise' &&
        this.selectedDate
      ) {

        const selected = new Date(this.selectedDate);

        return (
          complaintDate.getDate() === selected.getDate() &&
          complaintDate.getMonth() === selected.getMonth() &&
          complaintDate.getFullYear() === selected.getFullYear()
        );
      }

      // THIS WEEK

      if (this.selectedPeriod === 'This Week') {

        const oneWeekAgo = new Date();

        oneWeekAgo.setDate(now.getDate() - 7);

        return (
          complaintDate >= oneWeekAgo &&
          complaintDate <= now
        );
      }

      // MONTH WISE

      if (
        this.selectedPeriod === 'Month Wise' &&
        this.selectedMonth
      ) {

        return (
          complaintDate.getMonth() + 1 === Number(this.selectedMonth) &&
          complaintDate.getFullYear() === now.getFullYear()
        );
      }

      // YEAR WISE

      if (
        this.selectedPeriod === 'Year Wise' &&
        this.selectedYear
      ) {

        return (
          complaintDate.getFullYear() === Number(this.selectedYear)
        );
      }

      // THIS MONTH

      if (this.selectedPeriod === 'This Month') {

        return (
          complaintDate.getMonth() === now.getMonth() &&
          complaintDate.getFullYear() === now.getFullYear()
        );
      }

      // THIS YEAR

      if (this.selectedPeriod === 'This Year') {

        return (
          complaintDate.getFullYear() === now.getFullYear()
        );
      }

      return true;
    });

    this.updateSummaryCards();

    this.cdr.detectChanges();

    setTimeout(() => {

      this.createCharts();

    }, 0);
  }

  // =========================
  // SUMMARY CARDS
  // =========================

  updateSummaryCards(): void {

    this.totalComplaints = this.filteredRecords.length;

    this.resolvedComplaints = this.filteredRecords.filter(
      r => r.status?.trim().toLowerCase() === 'resolved'
    ).length;

    this.pendingComplaints = this.filteredRecords.filter(
      r => r.status?.trim().toLowerCase() === 'pending'
    ).length;

    this.inProgressComplaints = this.filteredRecords.filter(
      r => r.status?.trim().toLowerCase() === 'in progress'
    ).length;
  }

  // =========================
  // CREATE CHARTS
  // =========================

  createCharts(): void {

    if (this.trendChart) {
      this.trendChart.destroy();
    }

    if (this.statusChart) {
      this.statusChart.destroy();
    }

    if (this.categoryChart) {
      this.categoryChart.destroy();
    }

    this.createTrendChart();

    this.createStatusChart();

    this.createCategoryChart();
  }

  // =========================
  // TREND CHART
  // =========================

  createTrendChart(): void {

    const canvas = document.getElementById(
      'trendChart'
    ) as HTMLCanvasElement;

    if (!canvas) return;

    const grouped: { [key: string]: number } = {};

    this.filteredRecords.forEach(record => {

      const date = new Date(
        record.complaintDate
      ).toLocaleDateString();

      grouped[date] = (grouped[date] || 0) + 1;
    });

    this.trendChart = new Chart(canvas, {

      type: 'line',

      data: {

        labels: Object.keys(grouped),

        datasets: [
          {
            label: 'Complaints',
            data: Object.values(grouped),
            borderWidth: 3,
            tension: 0.4,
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

  // =========================
  // STATUS CHART
  // =========================

  createStatusChart(): void {

    const canvas = document.getElementById(
      'statusChart'
    ) as HTMLCanvasElement;

    if (!canvas) return;

    const pending = this.filteredRecords.filter(
      r => r.status?.trim().toLowerCase() === 'pending'
    ).length;

    const resolved = this.filteredRecords.filter(
      r => r.status?.trim().toLowerCase() === 'resolved'
    ).length;

    const inProgress = this.filteredRecords.filter(
      r => r.status?.trim().toLowerCase() === 'in progress'
    ).length;

    this.statusChart = new Chart(canvas, {

      type: 'doughnut',

      data: {

        labels: [
          'Pending',
          'Resolved',
          'In Progress'
        ],

        datasets: [
          {
            data: [
              pending,
              resolved,
              inProgress
            ]
          }
        ]
      },

      options: {

        responsive: true,

        maintainAspectRatio: false
      }
    });
  }

  // =========================
  // CATEGORY CHART
  // =========================

  createCategoryChart(): void {

    const canvas = document.getElementById(
      'categoryChart'
    ) as HTMLCanvasElement;

    if (!canvas) return;

    const grouped: { [key: string]: number } = {};

    this.filteredRecords.forEach(record => {

      const type = record.complaintType || 'Unknown';

      grouped[type] = (grouped[type] || 0) + 1;
    });

    this.categoryChart = new Chart(canvas, {

      type: 'bar',

      data: {

        labels: Object.keys(grouped),

        datasets: [
          {
            label: 'Complaints by Type',
            data: Object.values(grouped),
            borderWidth: 1
          }
        ]
      },

      options: {

        responsive: true,

        maintainAspectRatio: false
      }
    });
  }

  // =========================
  // EXPORT PDF
  // =========================

  exportReport(): void {

    const doc = new jsPDF('p', 'mm', 'a4');

    const pageWidth = doc.internal.pageSize.getWidth();

    const pageHeight = doc.internal.pageSize.getHeight();

    const generatedDate = new Date().toLocaleDateString();

    // =========================
    // HEADER
    // =========================

    doc.setFillColor(15, 23, 42);

    doc.rect(0, 0, pageWidth, 30, 'F');

    doc.setTextColor(255, 255, 255);

    doc.setFont('helvetica', 'bold');

    doc.setFontSize(20);

    doc.text('CivicSense Complaint Report', 14, 16);

    doc.setFontSize(10);

    doc.setFont('helvetica', 'normal');

    doc.text(`Generated On : ${generatedDate}`, 14, 23);

    doc.text(`Filter : ${this.selectedPeriod}`, pageWidth - 55, 23);

    // =========================
    // TABLE TITLE
    // =========================

    doc.setTextColor(17, 24, 39);

    doc.setFontSize(14);

    doc.setFont('helvetica', 'bold');

    doc.text('Complaint Records', 14, 45);

    // =========================
    // TABLE
    // =========================

    autoTable(doc, {

      startY: 52,

      head: [[
        'ID',
        'Area',
        'Complaint Type',
        'Severity',
        'Status',
        'Date'
      ]],

      body: this.filteredRecords.map(record => [

        record.complaintId ?? '',

        record.area ?? '',

        record.complaintType ?? '',

        record.severity ?? '',

        record.status ?? '',

        record.complaintDate
          ? new Date(record.complaintDate).toLocaleDateString()
          : ''
      ]),

      theme: 'grid',

      styles: {

        fontSize: 9,

        cellPadding: 3,

        lineColor: [229, 231, 235],

        lineWidth: 0.2,

        textColor: [31, 41, 55]
      },

      headStyles: {

        fillColor: [15, 23, 42],

        textColor: [255, 255, 255],

        fontStyle: 'bold',

        halign: 'center'
      },

      bodyStyles: {

        halign: 'center'
      },

      alternateRowStyles: {

        fillColor: [248, 250, 252]
      },

      columnStyles: {

        0: {
          cellWidth: 18
        },

        1: {
          cellWidth: 32
        },

        2: {
          cellWidth: 55
        },

        3: {
          cellWidth: 22
        },

        4: {
          cellWidth: 32
        },

        5: {
          cellWidth: 30
        }
      },

      didParseCell: function (data) {

        if (
          data.section === 'body' &&
          data.column.index === 4
        ) {

          const status = String(
            data.cell.raw || ''
          ).toLowerCase();

          if (status === 'resolved') {

            data.cell.styles.textColor = [22, 163, 74];

            data.cell.styles.fontStyle = 'bold';
          }

          else if (status === 'pending') {

            data.cell.styles.textColor = [245, 158, 11];

            data.cell.styles.fontStyle = 'bold';
          }

          else if (status === 'in progress') {

            data.cell.styles.textColor = [99, 102, 241];

            data.cell.styles.fontStyle = 'bold';
          }
        }
      },

      didDrawPage: function () {

        doc.setFontSize(9);

        doc.setTextColor(120, 120, 120);

        doc.text(
          'CivicSense - Smart Complaint Monitoring System',
          14,
          pageHeight - 10
        );

        doc.text(
          `Page ${doc.getNumberOfPages()}`,
          pageWidth - 28,
          pageHeight - 10
        );
      }
    });

    // =========================
    // SAVE PDF
    // =========================

    doc.save('CivicSense_Report.pdf');
  }
}