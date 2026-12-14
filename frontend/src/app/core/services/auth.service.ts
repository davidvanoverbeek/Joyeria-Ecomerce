import { inject, Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = '/api/auth';
  private readonly TOKEN_KEY = 'dayla_token';

  private currentUserSignal = signal<User | null>(this.getStoredUser());
  public currentUser = this.currentUserSignal.asReadonly();
  public isAuthenticated = computed(() => this.currentUser() !== null);

  public isAdmin = computed(() => {
    const user = this.currentUserSignal();
    if (!user || !user.role) return false;
    return user.role.toLowerCase() === 'admin';
  });

  private getStoredUser(): User | null {
    const stored = localStorage.getItem('dayla_user');
    return stored ? JSON.parse(stored) : null;
  }

  signin(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signin`, credentials).pipe(
      tap((response) => {
        if (response && response.user) {
          const normUser: User = {
            ...response.user,
            role: response.user.role.toLowerCase() as 'ADMIN' | 'USER'
          };
          this.currentUserSignal.set(normUser);
          localStorage.setItem(this.TOKEN_KEY, response.token);
          localStorage.setItem('dayla_user', JSON.stringify(response.user));
        }
      })
    );
  }

  signup(userData: Partial<User> & Record<string, unknown>): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signup`, userData).pipe(
      tap((res) => {
        if (res && res.user) {
          const normUser: User = {
            ...res.user,
            role: res.user.role.toLowerCase() as 'ADMIN' | 'USER'
          };
          this.currentUserSignal.set(normUser);
          localStorage.setItem('dayla_user', JSON.stringify(normUser));
          if (res.token) localStorage.setItem(this.TOKEN_KEY, res.token);
        }
      })
    );
  }

  createUserByAdmin(userData: Partial<User> & Record<string, unknown>): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/signup`, userData);
  }

  logout(): void {
    this.currentUserSignal.set(null);
    localStorage.removeItem('dayla_user');
    localStorage.removeItem(this.TOKEN_KEY);
  }
}
