import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ComplaintService } from '../../core/services/complaint.service';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-my-reports',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterModule],
  templateUrl: './my-reports.component.html',
  styleUrls: ['./my-reports.component.css']
})
export class MyReportsComponent implements OnInit {

  complaints: any[] = [];
  isLoading = false;

  constructor(
    private complaintService: ComplaintService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadComplaints();
  }

  loadComplaints(): void {
  this.isLoading = true;

  this.complaintService.getMyComplaints().subscribe({
    next: data => {

      this.complaints = (data || []).sort((a, b) => {
        return new Date(b.complaintDate).getTime() -
               new Date(a.complaintDate).getTime();
      });

      this.isLoading = false;
      this.cdr.detectChanges();
    },

    error: err => {
      console.error(err);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}
}