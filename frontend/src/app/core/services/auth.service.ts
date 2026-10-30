import { inject, Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthCredentials, AuthResponse } from '../models/ecomerce.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient); 

  currentUser = signal<any | null>(null);
  isAuthenticated = signal<boolean>(false);

  constructor() {
    this.checkTokenValidity();
  }

  signup(credentials: AuthCredentials): Observable<AuthResponse> {
    return (this.http).post<AuthResponse>('/api/auth/signup', credentials);
  }

  signin(credentials: AuthCredentials): Observable<AuthResponse> {
    return (this.http).post<AuthResponse>('/api/auth/signin', credentials).pipe(
      tap({
        next: (response: AuthResponse) => {
          if (response && response.token) {
            localStorage.setItem('jewel_token', response.token);
            this.currentUser.set(response.user);
          }
        },
        error: (err) => console.error('Error en servicio auth:', err)
      })
    );
  }

  private checkTokenValidity(): void {
    const token = localStorage.getItem('jewel_token');
    if (token) {
      try {
        this.isAuthenticated.set(true);
        this.currentUser.set({ name: 'Usuario Autenticado', role: 'USER'});
      } catch (error) {
        this.logout();
      }
    }
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem('jewel_token', res.token);
    this.currentUser.set(res.user);
    this.isAuthenticated.set(true);
  }

  logout(): void {
    localStorage.removeItem('jewel_token');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }
}
