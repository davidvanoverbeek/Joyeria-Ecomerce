import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';
import { Subject, takeUntil } from 'rxjs';
import { TranslationService } from '@app/core/services/translation.service';
import { ToastService } from '@app/core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit, OnDestroy {
  private formBuilder = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();
  public translationService = inject(TranslationService);

  errorMessage = '';

  loginForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    
    const credentials = this.loginForm.getRawValue();

    this.authService.signin(credentials)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess(
            'login.successTitle',
            this.translationService.translate('login.successMsg')
          );
          this.router.navigate(['/catalog']);
        },
        error: (err: HttpErrorResponse) => {
          const safeMsg = this.translationService.translate('login.invalidCredentials') !== 'login.invalidCredentials'
            ? this.translationService.translate('login.invalidCredentials')
            : 'Credenciales incorrectas. Intentalos de nuevo.';
          this.errorMessage = safeMsg;
          this.toastService.showError(err, 'toast.unauthorized');
        }
      });
  }
}
