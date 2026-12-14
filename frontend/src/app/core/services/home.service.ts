import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HomeService {
  private http = inject(HttpClient);
  getHomeContent(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>('/api/home-content');
  }
}
