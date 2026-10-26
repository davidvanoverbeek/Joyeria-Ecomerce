import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '@app/core/services/auth.service';
import { LocationService } from '@app/core/services/location.service';
import { Country, Comunity, Province, AuthCredentials } from '../../../core/models/ecomerce.models';
import { Subject, takeUntil } from 'rxjs';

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
  private destroy$ = new Subject<void>();

  errorMessage = '';

  countries = signal<Country[]>([]);
  comunities = signal<Comunity[]>([]);
  provinces = signal<Province[]>([]);

  signupForm = this.formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    countryId: ['', [Validators.required]],
    comunityId: ['', [Validators.required]],
    provinceId: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadCountries();
    this.listenToLocationChanges(); // 🚀 Inicializa todas las escuchas de la cascada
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
    // 1. Escucha de cambios en el selector de País
    this.signupForm.controls.countryId.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (countryId) => {
          if (countryId) {
            // Si el usuario selecciona un país válido, cargamos las comunidades autónomas
            this.locationService.getComunities()
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (data: Comunity[]) => this.comunities.set(data),
                error: (err: unknown) => console.error('Error cargando comunidades: ', err)
              });
          } else {
            // Si el país se deselecciona o vuelve a estar vacío, limpiamos y bloqueamos todo lo inferior
            this.comunities.set([]);
            this.provinces.set([]);
            this.signupForm.controls.comunityId.setValue('');
            this.signupForm.controls.provinceId.setValue('');
          }
        }
      });

    // 2. Escucha de cambios en el selector de Comunidad Autónoma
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
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    const rawValues = this.signupForm.getRawValue();

    const credentials: AuthCredentials = {
      email: rawValues.email,
      password: rawValues.password,
      name: rawValues.name,
      countryId: rawValues.countryId,
      comunityId: rawValues.comunityId,
      provinceId: rawValues.provinceId
    };

    this.authService.signup(credentials)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Registro completado con éxito: ', response);
          this.router.navigate(['/catalog']);
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage = err.error?.message || 'Ocurrio un error durante el registro. Intentalo de nuevo.';
        }
      });
  }
}
