import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '@app/core/services/auth.service';
import { LocationService } from '@app/core/services/location.service';
import { Country, Comunity, Province } from '../../../core/models/location.model';
import { AuthCredentials } from '@app/core/models/user.model';
import { TranslationService } from '@app/core/services/translation.service';
import { ToastService } from '@app/core/services/toast.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss'
})
export class SignupComponent implements OnInit, OnDestroy {
  private formBuilder = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private locationService = inject(LocationService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  public translationService = inject(TranslationService);

  private destroy$ = new Subject<void>();

  errorMessage = '';

  countries = signal<Country[]>([]);
  comunities = signal<Comunity[]>([]);
  provinces = signal<Province[]>([]);

  signupForm = this.formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    surname: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    countryId: ['', [Validators.required]],
    comunityId: ['', [Validators.required]],
    provinceId: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadCountries();
    this.listenToLocationChanges(); // Inicializa la cascada País -> Comunidad -> Provincia
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCountries(): void {
    this.locationService.getCountries()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Country[]) => this.countries.set(data),
        error: (err: unknown) => console.error('Error cargando paises: ', err)
      });
  }

  listenToLocationChanges(): void {
    // 1. Escucha de cambios en País
    this.signupForm.controls.countryId.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (countryId) => {
          this.comunities.set([]);
          this.provinces.set([]);
          this.signupForm.controls.comunityId.setValue('');
          this.signupForm.controls.provinceId.setValue('');
          if (countryId) {
            // Carga comunidades solo si hay un país seleccionado en este caso España
            this.locationService.getComunities()
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (data: Comunity[]) => this.comunities.set(data),
                error: (err: unknown) => console.error('Error cargando comunidades: ', err)
              });
          }
        }
      });

    // 2. Escucha de cambios en Comunidad Autónoma
    this.signupForm.controls.comunityId.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (comunityId) => {
          if (comunityId) {
            this.loadProvinces(comunityId);
          } else {
            this.provinces.set([]);
            this.signupForm.controls.provinceId.setValue('');
          }
        }
      });
  }

  loadProvinces(comunityId: string): void {
    this.signupForm.controls.provinceId.setValue('');
    this.locationService.getProvincesByComunities(comunityId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Province[]) => this.provinces.set(data),
        error: (err: unknown) => console.error('Error cargando provincias: ', err)
      });
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    const credentials = this.signupForm.getRawValue() as AuthCredentials;

    this.authService.signup(credentials)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess(
            'signup.successTitle',
            this.translationService.translate('signup.successMsg')
          );
          this.router.navigate(['/catalog']);
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = 'No se pudo completar el registro. Revisa los datos e intentalo de nuevo.';
          this.toastService.showError(err, 'toast.badRequest');
        }
      });
  }
}
