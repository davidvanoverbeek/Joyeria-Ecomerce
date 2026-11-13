import { HttpClient } from "@angular/common/http";
import { inject, Injectable, signal } from "@angular/core";
import { Observable } from "rxjs";
import { Jewel } from "../models/jewel.model";
import { PaginatedResponse } from "../models/pagination.model";

@Injectable({ providedIn: 'root' })
export class JewelryService {
    private http = inject(HttpClient);
    private apiUrl = '/api/entities';

    selectedJewel = signal<Jewel | null>(null);

    searchSuggestions(query: string): Observable<Jewel[]> {
        return this.http.get<any>(`/api/paginated-entities?table=jewerly&search=${encodeURIComponent(query)}`);
    }

    getPaginated(page: number, limit: number): Observable<PaginatedResponse<Jewel>> {
        return this.http.get<PaginatedResponse<Jewel>>(`/api/paginated-entities?table=jewelry&page=${page}&limit=${limit}`);
    }

    getById(id: string): void {
        this.http.get<Jewel>(`${this.apiUrl}/${id}`).subscribe(jewel => {
            this.selectedJewel.set(jewel);
        });
    }

    create(jewel: Omit<Jewel, 'id'>): Observable<Jewel> {
        return this.http.post<Jewel>(this.apiUrl, jewel);
    };

    update(id: string, jewel: Partial<Jewel>): Observable<Jewel> {
        return this.http.put<Jewel>(`${this.apiUrl}/${id}`, jewel);
    }

    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}