import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComplaintService, Complaint } from '../../core/services/complaint.service';

@Component({
  selector: 'app-manage-complaints',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-complaints.component.html',
  styleUrls: ['./manage-complaints.component.css']
})
export class ManageComplaintsComponent implements OnInit {

  complaints: Complaint[] = [];
  filteredComplaints: Complaint[] = [];

  searchText: string = '';
  selectedStatus: string = '';
  selectedPriority: string = '';
  selectedCategory: string = '';

  selectedMedia: any = null;

  loading: boolean = true;
  errorMessage: string = '';

  showModal: boolean = false;
  modalLoading: boolean = false;
  modalError: string = '';
  selectedComplaint: any = null;

  complaintCategories: string[] = [
    'Road Damage',
    'Potholes',
    'Garbage Collection',
    'Street Light Issue',
    'Water Leakage',
    'Drainage Problem',
    'Illegal Parking',
    'Traffic Signal Issue',
    'Noise Pollution',
    'Air Pollution',
    'Sewage Overflow',
    'Broken Footpath',
    'Public Toilet Issue',
    'Electricity Problem',
    'Tree Fallen',
    'Animal Issue',
    'Water Supply Problem',
    'Construction Waste',
    'Encroachment',
    'Mosquito Problem',
    'Flooding',
    'Internet Cable Damage',
    'Dead Animal',
    'Manhole Open',
    'Dust Pollution',
    'Street Cleaning Issue',
    'Public Safety Concern',
    'Fire Hazard',
    'Unauthorized Construction',

    // ROAD & TRANSPORT
    'Road Crack',
    'Road Blockage',
    'Bridge Damage',
    'Bus Stop Damage',
    'Traffic Congestion',
    'Signal Not Working',
    'Parking Violation',
    'Speed Breaker Damage',
    'Divider Damage',
    'Accident-Prone Area',

    // WATER RELATED
    'Water Contamination',
    'No Water Supply',
    'Pipe Burst',
    'Water Logging',
    'Low Water Pressure',
    'Overflowing Water Tank',
    'Dirty Drinking Water',

    // ELECTRICITY
    'Power Cut',
    'Loose Electric Wire',
    'Transformer Damage',
    'Electric Pole Damage',
    'Short Circuit Risk',

    // SANITATION
    'Garbage Overflow',
    'Unclean Area',
    'Public Dustbin Full',
    'Open Dumping',
    'Medical Waste',
    'Dead Animal Removal',
    'Toilet Maintenance',

    // ENVIRONMENT
    'Tree Cutting',
    'Illegal Burning',
    'Smoke Pollution',
    'Industrial Pollution',
    'Chemical Leakage',
    'Water Pollution',
    'Plastic Waste',

    // SAFETY
    'Street Harassment',
    'Suspicious Activity',
    'Public Fight',
    'Theft Complaint',
    'Broken CCTV Camera',
    'Unsafe Area',
    'Abandoned Vehicle',

    // ANIMAL
    'Stray Dogs',
    'Animal Attack',
    'Dead Animal on Road',
    'Cattle on Road',
    'Animal Noise',

    // GOVERNMENT PROPERTY
    'Park Damage',
    'Playground Damage',
    'Government Building Damage',
    'Bench Damage',
    'Street Sign Damage',

    // DISASTER
    'Flood Emergency',
    'Fire Emergency',
    'Building Collapse Risk',
    'Landslide Risk',
    'Storm Damage',

    // DIGITAL / INTERNET
    'Internet Outage',
    'Fiber Cable Damage',
    'Mobile Network Issue',
    'Public WiFi Problem',

    // HEALTH
    'Mosquito Breeding',
    'Disease Spread Concern',
    'Food Safety Complaint',
    'Hospital Cleanliness',

    // OTHER
    'Noise from Construction',
    'Illegal Advertisement',
    'Unauthorized Hawkers',
    'Public Drinking',
    'Open Manhole',
    'Damaged Sewer Line',
    'Drain Blockage',
    'Rainwater Issue',
    'Other'
  ];

  constructor(
    private complaintService: ComplaintService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getComplaints();
  }

  getComplaints(): void {

    this.loading = true;
    this.errorMessage = '';

    this.complaintService.getAllComplaints().subscribe({

      next: (data: Complaint[]) => {

        this.complaints = data.sort((a: any, b: any) => {

          const dateA = new Date(
            a.createdAt || a.date || a.complaintDate
          ).getTime();

          const dateB = new Date(
            b.createdAt || b.date || b.complaintDate
          ).getTime();

          return dateB - dateA;
        });

        this.applyFilters();

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Error loading complaints:', err);

        this.errorMessage = 'Failed to load complaints';

        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {

    this.filteredComplaints = this.complaints.filter((complaint) => {

      const matchesSearch =
        !this.searchText ||
        complaint.userName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        complaint.complaintType?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        complaint.area?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        complaint.complaintId?.toString().includes(this.searchText);

      const matchesStatus =
        !this.selectedStatus ||
        complaint.status === this.selectedStatus;

      const matchesPriority =
        !this.selectedPriority ||
        complaint.severity?.toString() === this.selectedPriority;

      const matchesCategory =
        !this.selectedCategory ||
        complaint.complaintType === this.selectedCategory;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory
      );
    });
  }

  viewComplaint(id: number): void {

    this.showModal = true;
    this.modalLoading = true;
    this.modalError = '';
    this.selectedComplaint = null;

    this.complaintService.getComplaintById(id).subscribe({

      next: (data: any) => {

        console.log('Complaint details received:', data);

        this.selectedComplaint = data;

        this.modalLoading = false;

        this.modalError = '';

        this.cdr.detectChanges();
      },

      error: (err: any) => {

        console.error('Error loading complaint details:', err);

        this.modalError = 'Failed to load complaint details';

        this.modalLoading = false;

        this.cdr.detectChanges();
      }
    });
  }

  updateStatus(): void {

    if (!this.selectedComplaint) return;

    const id = this.selectedComplaint.complaintId;

    const status = this.selectedComplaint.status;

    this.complaintService.updateComplaintStatus(id, status).subscribe({

      next: () => {

        const complaintIndex = this.complaints.findIndex(
          c => c.complaintId === id
        );

        if (complaintIndex !== -1) {
          this.complaints[complaintIndex].status = status;
        }

        this.applyFilters();

        this.closeModal();

        this.cdr.detectChanges();

        alert('Status updated successfully');
      },

      error: (err: any) => {

        console.error('Error updating status:', err);

        alert('Failed to update status');
      }
    });
  }

  closeModal(): void {

    this.showModal = false;

    this.selectedComplaint = null;

    this.modalError = '';
  }

  getSeverityLabel(severity: number | string): string {

    switch (severity?.toString()) {

      case '1':
        return 'Low';

      case '2':
        return 'Medium';

      case '3':
        return 'High';

      case '4':
        return 'Critical';

      case '5':
        return 'Emergency';

      default:
        return severity?.toString() || '';
    }
  }

  formatComplaintDate(dateValue: string): string {

    if (!dateValue) return '';

    const cleanDate = dateValue.split('.')[0];

    const date = new Date(cleanDate);

    if (isNaN(date.getTime())) return dateValue;

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  isImage(fileType: string): boolean {
    return fileType?.startsWith('image/');
  }

  isVideo(fileType: string): boolean {
    return fileType?.startsWith('video/');
  }

  openFullscreen(file: any) {
    this.selectedMedia = file;
  }

  closeFullscreen() {
    this.selectedMedia = null;
  }
}