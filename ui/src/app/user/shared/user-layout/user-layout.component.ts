import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { filter } from 'rxjs/operators';
import { ChatbotComponent } from '../../../shared/chatbot/chatbot.component';

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [RouterModule, ChatbotComponent],
  templateUrl: './user-layout.component.html',
  styleUrls: ['./user-layout.component.css']
})
export class UserLayoutComponent {

  userName: string | null = '';
  pageTitle = 'Dashboard';
  
  constructor(private router: Router, private authService: AuthService) {

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {

        const url = event.urlAfterRedirects;

        if (url.includes('dashboard')) {
          this.pageTitle = 'Dashboard';
        }
        else if (url.includes('report-issue')) {
          this.pageTitle = 'Report Issue';
        }
        else if (url.includes('my-reports')) {
          this.pageTitle = 'My Reports';
        }

      });
  }
  
  ngOnInit(): void {
    this.userName = this.authService.getUserName();
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}