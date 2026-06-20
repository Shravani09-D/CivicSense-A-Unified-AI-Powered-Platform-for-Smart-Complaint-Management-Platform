import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService, AppUser } from '../../core/services/user.service';

@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-users.component.html',
  styleUrls: ['./manage-users.component.css']
})
export class ManageUsersComponent implements OnInit {
  searchText: string = '';
  loading: boolean = true;
  errorMessage: string = '';

  users: AppUser[] = [];

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getAllUsers().subscribe({
      next: (data: AppUser[]) => {
        this.users = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading users:', err);
        this.errorMessage = 'Failed to load users';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredUsers(): AppUser[] {
    return this.users.filter((user) =>
      user.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
      user.email.toLowerCase().includes(this.searchText.toLowerCase()) ||
      user.phone.includes(this.searchText) ||
      user.userId.toString().includes(this.searchText)
    );
  }

  viewUser(id: number): void {
    console.log('View user:', id);
  }

  toggleUserStatus(user: AppUser): void {
    const request$ =
      user.status === 'Active'
        ? this.userService.blockUser(user.userId)
        : this.userService.unblockUser(user.userId);

    request$.subscribe({
      next: () => {
        user.status = user.status === 'Active' ? 'Inactive' : 'Active';
        this.users = [...this.users];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error(err);
        alert('Failed to update user status');
      }
    });
  }
}