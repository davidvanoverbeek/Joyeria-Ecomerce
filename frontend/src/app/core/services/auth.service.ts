import { inject, Injectable, signal, computed } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";
import { AuthCredentials, AuthResponse } from "../models/ecomerce.models";

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http: HttpClient = inject(HttpClient);
    private apiurl = 'http://localhost:3000/auth';

    currentUser = signal<AuthResponse['user'] | null>(null);
    isAuthenticated = computed(() => !!this.currentUser());

    signup(credentials: AuthCredentials): Observable<AuthResponse> {
        return this.http.post<any>(`${this.apiurl}/signup`, credentials);
    }

    sigin(credentials: AuthCredentials): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiurl}/signin`, credentials).pipe(
            tap((response: AuthResponse) => {
                localStorage.setItem('jewel_token', response.token);
                this.currentUser.set(response.user);
            })
        );
    }

    logout() {
        localStorage.removeItem('jewel_token');
        this.currentUser.set(null);
    }
}