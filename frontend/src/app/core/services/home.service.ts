import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class HomeService {
    private http = inject(HttpClient);
    getHomeContent(): Observable<any> { 
        return this.http.get<any>('/api/home-content');
    }
}