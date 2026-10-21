import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Country, Comunity, Province } from "../models/ecomerce.models";

@Injectable({ providedIn: 'root' })
export class LocationService {
    private http = inject(HttpClient);

    getCountries(): Observable<Country[]> {
        return this.http.get<Country[]>('/api/location/countries');
    }

    getComunities(): Observable<Comunity[]> {
        return this.http.get<Comunity[]>('/api/location/comunities');
    }

    getProvincesByComunities(comunityId: string): Observable<Province[]> {
        return this.http.get<Province[]>(`/api/location/provinces/${comunityId}`);
    }
}