import { HttpClient } from "@angular/common/http";
import { inject, Injectable, signal } from "@angular/core";
import { Observable } from "rxjs";
import { JewerlyItem, PaginatedResponse } from "../models/ecomerce.models";

@Injectable({ providedIn: 'root' })
export class JewerlyService {
    private http = inject(HttpClient);
    private apiUrl = '/api/entities';

    selectedJewel = signal<JewerlyItem | null>(null);

    searchSuggestions(query: string): Observable<JewerlyItem[]> {
        return this.http.get<any>(`/api/paginated-entities?table=jewerly&search=${encodeURIComponent(query)}`);
    }

    getPaginated(page: number, limit: number): Observable<PaginatedResponse<JewerlyItem>> {
        return this.http.get<PaginatedResponse<JewerlyItem>>(`/api/paginated-entities?page=${page}&limit=${limit}`);
    }

    getById(id: string): void {
        this.http.get<JewerlyItem>(`${this.apiUrl}/${id}`).subscribe(jewel => {
            this.selectedJewel.set(jewel);
        });
    }

    create(jewel: Omit<JewerlyItem, 'id'>): Observable<JewerlyItem> {
        return this.http.post<JewerlyItem>(this.apiUrl, jewel);
    };

    update(id: string, jewel: Partial<JewerlyItem>): Observable<JewerlyItem> {
        return this.http.put<JewerlyItem>(`${this.apiUrl}/${id}`, jewel);
    }

    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}