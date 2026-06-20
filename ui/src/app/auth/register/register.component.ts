import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage = '';

  showModal = false;
  modalType: 'terms' | 'privacy' = 'terms';
  modalTitle = '';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      FullName: ['', Validators.required],
      Email: ['', [Validators.required, Validators.email]],
      Role: ['', Validators.required],
      PhoneNumber: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{10}$')]
      ],
      Password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  register() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      alert('Please fill all required fields correctly.');
      return;
    }

    const confirmAccept = confirm(
      'By clicking OK, you agree to the Terms & Conditions and Privacy Policy of CivicSense.'
    );

    if (!confirmAccept) {
      return;
    }

    this.http.post(
      'https://localhost:44362/api/auth/register',
      this.registerForm.value
    ).subscribe({
      next: () => {
        alert('Registration successful');
        this.router.navigate(['/login']);
      },
      error: err => {
        console.error(err);

        if (err.status === 400) {
          if (typeof err.error === 'string') {
            this.errorMessage = err.error;
            alert(err.error);
          } else if (err.error?.message) {
            this.errorMessage = err.error.message;
            alert(err.error.message);
          } else {
            this.errorMessage = 'Registration failed';
            alert('Registration failed');
          }
        } else {
          this.errorMessage = 'Something went wrong. Please try again.';
          alert('Something went wrong. Please try again.');
        }
      }
    });
  }

  openModal(type: 'terms' | 'privacy', event?: Event) {
    if (event) {
      event.preventDefault();
    }

    this.modalType = type;
    this.modalTitle =
      type === 'terms' ? 'Terms & Conditions' : 'Privacy Policy';

    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }
}