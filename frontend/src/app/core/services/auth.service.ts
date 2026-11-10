import { inject, Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User } from '../models/user.nodel';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient); 
  private apiUrl = 'http://localhost:3000/auth';

  private currentUserSignal = signal<User | null>(this.getStoredUser());
  public currentUser = this.currentUserSignal.asReadonly();
  public isAuthenticated = computed(() => this.currentUser() !== null);
  public isAdmin = computed(() => this.currentUser()?.role === 'admin');
  private getStoredUser(): User | null {
    const stored = localStorage.getItem('dayla_user');
    return stored ? JSON.parse(stored) : null;
  }

  login(credentials: { email: string; password: string }): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/login`, credentials).pipe(
      tap(user => {
        this.currentUserSignal.set(user);
        localStorage.setItem('dayla_user', JSON.stringify(user));
      })
    );
  }

  createUserByAdmin(userData: User): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/register`, userData);
  }

  logout(): void {
    this.currentUserSignal.set(null);
    localStorage.removeItem('dayla_user');
  }
}
