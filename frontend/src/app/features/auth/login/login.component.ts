import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';
import { AuthCredentials, AuthResponse } from '../../../../app/core/models/ecomerce.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private formBuilder = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  errorMessage = '';

  loginForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  onSubmit(): void {
    console.log('Intentando hacer login con:', this.loginForm.getRawValue());
    
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    
    const credentials = this.loginForm.getRawValue() as AuthCredentials;

    this.authService.signin(credentials).subscribe({
      next: (response: AuthResponse) => {
        console.log('Login exitoso:', response);
        this.router.navigate(['/catalog']);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err.error?.message || 'Credenciales incorrectas. Inténtalo de nuevo.';
      }
    });
  }
}
