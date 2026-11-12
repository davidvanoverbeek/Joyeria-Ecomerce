import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

export interface Jewel {
    id?: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    stock: number;
    category: string;
}

@Injectable({
    providedIn: 'root'
})
export class JewelsService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/api/entities';

    getJewels(): Observable<Jewel[]> {
        return this.http.get<Jewel[]>(`${this.apiUrl}?table=jewelry`);
    }

    createJewel(jewel: Jewel): Observable<Jewel> {
        return this.http.post<Jewel>(`${this.apiUrl}?table=jewelry`, jewel)
    }

    updateJewel(id: string, jewel: Partial<Jewel>): Observable<Jewel> {
        return this.http.put<Jewel>(`${this.apiUrl}/${id}?table=jewelry`, jewel);
    }

    deleteJewel(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}?table=jewelry`);
    }
}