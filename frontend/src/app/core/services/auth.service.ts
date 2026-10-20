import { inject, Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthCredentials, AuthResponse } from '../models/ecomerce.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http: HttpClient = inject(HttpClient); 
  private apiUrl = 'http://localhost:3000/auth'; 

  currentUser = signal<AuthResponse['user'] | null>(null);
  isAuthenticated = computed(() => !!this.currentUser());

  signup(credentials: AuthCredentials): Observable<AuthResponse> {
    return (this.http as HttpClient).post<AuthResponse>(`${this.apiUrl}/signup`, credentials);
  }

  signin(credentials: AuthCredentials): Observable<AuthResponse> {
    return (this.http as HttpClient).post<AuthResponse>(`${this.apiUrl}/signin`, credentials).pipe(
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

  logout(): void {
    localStorage.removeItem('jewel_token');
    this.currentUser.set(null);
  }
}
