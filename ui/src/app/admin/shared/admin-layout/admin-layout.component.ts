import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent implements OnInit {

  adminName: string = 'Admin';
  pageTitle: string = 'Dashboard';

  constructor(private router: Router) {}

  ngOnInit(): void {

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {

        const url = this.router.url;

        if (url.includes('dashboard')) {
          this.pageTitle = 'Dashboard';
        }
        else if (url.includes('manage-complaints')) {
          this.pageTitle = 'Manage Complaints';
        }
        else if (url.includes('manage-users')) {
          this.pageTitle = 'Manage Users';
        }
        else if (url.includes('area-status')) {
          this.pageTitle = 'Area Status';
        }
        else if (url.includes('reports')) {
          this.pageTitle = 'Reports';
        }
        else if (url.includes('settings')) {
          this.pageTitle = 'Settings';
        }
      });
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}