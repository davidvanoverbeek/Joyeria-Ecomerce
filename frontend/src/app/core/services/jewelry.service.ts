import { HttpClient } from "@angular/common/http";
import { inject, Injectable, signal } from "@angular/core";
import { Observable, tap } from "rxjs";
import { Jewel } from "../models/jewel.model";
import { PaginatedResponse } from "../models/pagination.model";
import { Product } from "../models/product.model";

@Injectable({ providedIn: 'root' })
export class JewelryService {
    private http = inject(HttpClient);
    private apiUrl = '/api/entities';

    private jewelsSignal = signal<Product[]>([]);
    public jewels = this.jewelsSignal.asReadonly();

    private selectedJewelSignal = signal<Product | null>(null);
    public selectedJewel = this.selectedJewelSignal.asReadonly();

    constructor() {
        this.loadJewels();
    }

    loadJewels(): void {
        this.http.get<Product[]>(this.apiUrl).subscribe({
            next: (data) => this.jewelsSignal.set(data),
            error: (err) => console.error('Error al cargar las joyas:', err)
        });
    }

    searchSuggestions(query: string): Observable<Jewel[]> {
        return this.http.get<any>(`/api/paginated-entities?table=jewerly&search=${encodeURIComponent(query)}`);
    }

    getPaginated(page: number, limit: number): Observable<PaginatedResponse<Jewel>> {
        return this.http.get<PaginatedResponse<Jewel>>(`/api/paginated-entities?table=jewelry&page=${page}&limit=${limit}`);
    }

    getById(id: string): void {
        this.http.get<Product>(`${this.apiUrl}/${id}`).subscribe({
            next: (jewel) => this.selectedJewelSignal.set(jewel),
            error: (err) => console.error('Error al obtener la joya:', err) 
        });
    }

    createJewel(newJewel: Partial<Product>): Observable<Product> {
        return this.http.post<Product>(this.apiUrl, newJewel).pipe(
            tap((createdJewel) => {
                this.jewelsSignal.update(list => [createdJewel, ...list]);
            })
        );
    }

    updateJewel(id: string, updatedData: Partial<Product>): Observable<Product> {
        return this.http.put<Product>(`${this.apiUrl}/${id}`, updatedData).pipe(
            tap((updatedJewel) => {
                this.jewelsSignal.update(list =>
                    list.map(item => (item.id === id || item._id === id) ? updatedJewel : item)
                );
            })
        );
    }

    deleteJewel(id: string): Observable<any> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
            tap(() => {
                this.jewelsSignal.update(list =>
                    list.filter(item => item.id !== id && item._id !== id)
                );
            })
        );
    }
}