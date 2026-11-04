import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthCredentials, AuthResponse } from '../models/ecomerce.models';
import { S } from '@angular/cdk/scrolling-module.d-e181b1be';

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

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
    return this.http.post<AuthResponse>('/api/auth/signup', credentials).pipe(
      tap((response: AuthResponse) => this.setSession(response))
    );
  }

  signin(credentials: AuthCredentials): Observable<AuthResponse> {
    return (this.http).post<AuthResponse>('/api/auth/signin', credentials).pipe(
      tap((response: AuthResponse) => this.setSession(response))
    );
  }

  private checkTokenValidity(): void {
    const token = localStorage.getItem('jewel_token');
    const savedUser = localStorage.getItem('jewl_user');

    if (token) {
      this.isAuthenticated.set(true);
      if (savedUser) {
        try {
          this.currentUser.set(JSON.parse(savedUser));
        } catch (error) {
          this.currentUser.set({ name: 'Usuario Autenticado' });
        }
      } else {
        this.currentUser.set({ name: 'Usuario Autenticado' });
      }
    } else {
      this.logout();
    }
  }

  private setSession(res: AuthResponse): void {
    if (res && res.token && res.user) {
      localStorage.setItem('jewel_token', res.token);
      localStorage.setItem('jewel_user', JSON.stringify(res.user));

      this.currentUser.set(res.user);
      this.isAuthenticated.set(true);
    }
  }

  logout(): void {
    localStorage.removeItem('jewel_token');
    localStorage.removeItem('jewel_user');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }
}
