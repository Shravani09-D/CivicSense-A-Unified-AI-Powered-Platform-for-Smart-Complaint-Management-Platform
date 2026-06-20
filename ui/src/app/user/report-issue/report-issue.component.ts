// report-issue.component.ts

import { ChangeDetectorRef, Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import {
  IssueService,
  AiSuggestion,
  AddComplaintResponse
} from '../../core/services/issue.service';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './report-issue.component.html',
  styleUrls: ['./report-issue.component.css']
})
export class ReportIssueComponent {

  // =========================
  // FORM FIELDS
  // =========================

  complaintType = '';
  area = '';
  severity: number | null = null;

  // =========================
  // FILES
  // =========================

  selectedFiles: File[] = [];
  imagePreview: string | null = null;

  // =========================
  // UI STATES
  // =========================

  isSubmitting = false;

  successMessage = '';
  errorMessage = '';

  complaintId: number | null = null;

  aiSuggestion: AiSuggestion | null = null;

  // =========================
  // DROPDOWN
  // =========================

  showComplaintDropdown = false;

  complaintTypes: string[] = [

  'Road Damage',
  'Potholes',
  'Garbage Overflow',
  'Garbage Collection',
  'Water Leakage',
  'No Water Supply',
  'Drainage Problem',
  'Sewage Overflow',
  'Street Light Issue',
  'Open Manhole',
  'Loose Electric Wire',
  'Tree Fallen',
  'Public Toilet Issue',
  'Illegal Parking'
  ];

  filteredComplaintTypes: string[] = [...this.complaintTypes];

  constructor(
    private issueService: IssueService,
    private cdr: ChangeDetectorRef
  ) {}

  // =========================
  // FILTER DROPDOWN
  // =========================

  filterComplaintTypes(): void {

    const search =
      this.complaintType
        .toLowerCase()
        .trim();

    this.filteredComplaintTypes =
      this.complaintTypes.filter(type =>
        type.toLowerCase().includes(search)
      );

    this.showComplaintDropdown = true;
  }

  // =========================
  // SELECT DROPDOWN ITEM
  // =========================

  selectComplaintType(type: string): void {

    this.complaintType = type;

    this.showComplaintDropdown = false;
  }

  // =========================
  // CLOSE DROPDOWN
  // =========================

  @HostListener('document:click', ['$event'])
  closeDropdown(event: any): void {

    if (
      !event.target.closest('.complaint-dropdown')
    ) {
      this.showComplaintDropdown = false;
    }
  }

  // =========================
  // FILE SELECT + COMPRESS
  // =========================

  async onFileSelected(
    event: Event
  ): Promise<void> {

    const input =
      event.target as HTMLInputElement;

    if (
      !input.files ||
      input.files.length === 0
    ) {

      this.selectedFiles = [];
      this.imagePreview = null;

      return;
    }

    const originalFile =
      input.files[0];

    const compressedFile =
      await this.compressImage(
        originalFile
      );

    this.selectedFiles = [
      compressedFile
    ];

    if (
      compressedFile.type.startsWith(
        'image/'
      )
    ) {

      const reader =
        new FileReader();

      reader.onload = () => {

        this.imagePreview =
          reader.result as string;
      };

      reader.readAsDataURL(
        compressedFile
      );

    } else {

      this.imagePreview = null;
    }
  }

  // =========================
  // IMAGE COMPRESSOR
  // =========================

  compressImage(
    file: File
  ): Promise<File> {

    return new Promise(
      (resolve) => {

        const image =
          new Image();

        image.src =
          URL.createObjectURL(file);

        image.onload = () => {

          const canvas =
            document.createElement(
              'canvas'
            );

          const MAX_WIDTH = 800;

          const scaleSize =
            MAX_WIDTH /
            image.width;

          canvas.width =
            MAX_WIDTH;

          canvas.height =
            image.height *
            scaleSize;

          const ctx =
            canvas.getContext(
              '2d'
            );

          ctx?.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
          );

          canvas.toBlob(
            (blob) => {

              if (!blob) return;

              const compressedFile =
                new File(
                  [blob],
                  file.name,
                  {
                    type:
                      'image/jpeg'
                  }
                );

              resolve(
                compressedFile
              );

            },
            'image/jpeg',
            0.6
          );
        };
      }
    );
  }

  // =========================
  // SUBMIT COMPLAINT
  // =========================

  submitComplaint(): void {

    if (this.isSubmitting)
      return;

    this.successMessage = '';
    this.errorMessage = '';

    this.aiSuggestion = null;
    this.complaintId = null;

    if (
      !this.complaintType.trim() ||
      !this.area.trim() ||
      this.severity === null
    ) {

      this.errorMessage =
        'Please fill all required fields.';

      return;
    }

    if (
      this.selectedFiles.length === 0
    ) {

      this.errorMessage =
        'Please upload an image.';

      return;
    }

    const formData =
      new FormData();

    formData.append(
      'ComplaintType',
      this.complaintType
    );

    formData.append(
      'Area',
      this.area
    );

    formData.append(
      'Severity',
      this.severity.toString()
    );

    formData.append(
      'Files',
      this.selectedFiles[0]
    );

    this.isSubmitting = true;

    this.issueService
      .createComplaint(formData)
      .pipe(
        finalize(() => {

          this.isSubmitting = false;
        })
      )
      .subscribe({

        next: (
          response:
            AddComplaintResponse
        ) => {

          this.successMessage =
            response.message;

          this.complaintId =
            response.complaintId;

          this.aiSuggestion =
            response.aiSuggestion;

          this.resetFormFields();
          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            error.status === 0
          ) {

            this.errorMessage =
              'Cannot connect to server.';

          } else if (
            error.error?.message
          ) {

            this.errorMessage =
              error.error.message;

          } else if (
            typeof error.error ===
            'string'
          ) {

            this.errorMessage =
              error.error;

          } else {

            this.errorMessage =
              'Failed to submit complaint.';
          }
        }
      });
  }

  // =========================
  // RESET FORM
  // =========================

  resetFormFields(): void {

    this.complaintType = '';

    this.area = '';

    this.severity = null;

    this.selectedFiles = [];

    this.imagePreview = null;

    this.filteredComplaintTypes = [
      ...this.complaintTypes
    ];
  }

  // =========================
  // RISK BADGE
  // =========================

  getRiskClass(
    riskLevel?: string
  ): string {

    if (!riskLevel)
      return '';

    const level =
      riskLevel.toLowerCase();

    if (level === 'high')
      return 'risk-high';

    if (level === 'medium')
      return 'risk-medium';

    if (level === 'low')
      return 'risk-low';

    return '';
  }
}