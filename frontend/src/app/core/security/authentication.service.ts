import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { User, AuthCredentials, AuthResponse } from '../models/user.model';
import { catchError, Observable, tap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
  private http: HttpClient = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = 'http://localhost:3000';

  public readonly LOGIN_PATH = '/api/auth/signin';
  public readonly SIGNUP_PATH = '/api/auth/signup';

  private currentUserSignal = signal<User | null>(this.getStoredUser());

  public currentUser = computed(() => this.currentUserSignal());
  public isAuthenticated = computed(() => !!this.currentUserSignal());
  public isAdmin = computed(() => {
    const user = this.currentUserSignal();
    return user ? user.role?.toUpperCase() === 'ADMIN' : false;
  });

  constructor() {}

  public getToken(): string {
    return localStorage.getItem('dayla_token') || '';
  }

  public getStoredUser(): User | null {
    try {
      const storedUser = localStorage.getItem('dayla_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error('Error al recuperar el usuario del almacenamiento local', error);
      return null;
    }
  }

  public signin(credentials: AuthCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}${this.LOGIN_PATH}`, credentials).pipe(
      tap((response: AuthResponse) => {
        if (response && response.token) {
          localStorage.setItem('dayla_token', response.token);
          localStorage.setItem('dayla_user', JSON.stringify(response.user));
          this.currentUserSignal.set(response.user);
        }
      }),
      catchError((error) => {
        console.error('Error en el proceso de signin:', error);
        return throwError(() => error);
      })
    );
  }

  public signup(userData: Partial<User> & Record<string, unknown>): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}${this.SIGNUP_PATH}`, userData).pipe(
      tap((response: AuthResponse) => {
        if (response && response.token) {
          localStorage.setItem('dayla_token', response.token);
          localStorage.setItem('dayla_user', JSON.stringify(response.user));
          this.currentUserSignal.set(response.user);
        }
      }),
      catchError((error) => {
        console.error('Error en el proceso de signup:', error);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('dayla_token');
    localStorage.removeItem('dayla_user');
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }
}
