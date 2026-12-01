import { Injectable, signal } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class LoadingService {
    private activeRequests = 0;
    private _isLoading = signal<boolean>(false);

    public readonly isLoading = this._isLoading.asReadonly();

    public show(): void {
        this.activeRequests++;
        this._isLoading.set(true);
    }

    public hide(): void {
        this.activeRequests = Math.max(0, this.activeRequests - 1);
        if (this.activeRequests === 0) {
            this._isLoading.set(false);
        }
    }

    public reset(): void {
        this.activeRequests = 0;
        this._isLoading.set(false);
    }
}