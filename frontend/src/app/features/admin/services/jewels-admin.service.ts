import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Jewel } from "../interfaces/jewel.interface";

@Injectable({
    providedIn: 'root'
})
export class JewelsAdminService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/api/entities';

    getJewels(): Observable<Jewel[]> {
        return this.http.get<Jewel[]>(this.apiUrl);
    }

    getJewelById(id: string): Observable<Jewel> {
        return this.http.get<Jewel>(`${this.apiUrl}/${id}`);
    }

    createJewel(jewel: Jewel | FormData): Observable<Jewel> {
        return this.http.post<Jewel>(this.apiUrl, jewel);
    }

    updateJewel(id: string, jewel: Jewel | FormData): Observable<Jewel> {
        return this.http.put<Jewel>(`${this.apiUrl}/${id}`, jewel);
    }

    deleteJewel(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}