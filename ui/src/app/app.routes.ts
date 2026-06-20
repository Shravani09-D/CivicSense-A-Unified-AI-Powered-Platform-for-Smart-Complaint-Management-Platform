import { Routes } from '@angular/router';

import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';

import { AdminLayoutComponent } from './admin/shared/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component';
import { ManageComplaintsComponent } from './admin/manage-complaints/manage-complaints.component';
import { ManageUsersComponent } from './admin/manage-users/manage-users.component';
import { AreaStatusComponent } from './admin/area-status/area-status.component';
import { ReportsComponent } from './admin/reports/reports.component';

import { UserLayoutComponent } from './user/shared/user-layout/user-layout.component';
import { UserDashboardComponent } from './user/user-dashboard/user-dashboard.component';
import { ReportIssueComponent } from './user/report-issue/report-issue.component';
import { MyReportsComponent } from './user/my-reports/my-reports.component';
import { ForgotPasswordComponent } from './auth/forget-password/forgot-password.component';
import { ResetPasswordComponent } from './auth/reset-password/reset-password.component';
import { HomeComponent } from './home/home.component';
import { ProfileComponent } from './user/profile/profile.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {path: 'forgot-password',component: ForgotPasswordComponent},
  {path: 'reset-password',component: ResetPasswordComponent},

  // Admin layout routes
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'Admin' },
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'manage-complaints', component: ManageComplaintsComponent },
      { path: 'manage-users', component: ManageUsersComponent },
      { path: 'area-status', component: AreaStatusComponent },
      { path: 'reports', component: ReportsComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // User layout routes
  {
    path: 'user',
    component: UserLayoutComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'User' },
    children: [
      { path: 'dashboard', component: UserDashboardComponent },
      { path: 'report-issue', component: ReportIssueComponent },
      { path: 'my-reports', component: MyReportsComponent },
      { path: 'my-profile', component: ProfileComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  { path: '', redirectTo: 'login', pathMatch: 'full' }
];