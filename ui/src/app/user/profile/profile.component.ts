import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileService } from '../../core/services/profile.service';
import { profile } from '../models/profile';
import { Router, RouterModule } from '@angular/router';
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  user: profile | null = null;
  loading = true;
  errorMessage = '';

  constructor(private profileService: ProfileService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.profileService.getMyProfile().subscribe({
      next: (data) => {
        this.user = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Failed to load profile';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteAccount(): void {
    const confirmed = confirm('Are you sure you want to delete your account?');

    if (!confirmed) return;

    this.profileService.deleteMyAccount().subscribe({
      next: () => {
        localStorage.removeItem('token');
        alert('Account deleted successfully');
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error(error);
        alert('Failed to delete account');
      }
    });
  }
}