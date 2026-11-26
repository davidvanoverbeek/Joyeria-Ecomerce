import { Injectable, signal } from "@angular/core";

export interface CartToastState {
    visible: boolean;
    itemName: string;
}

@Injectable({
    providedIn: 'root'
})
export class CartToastService {
    private hideTimeout: ReturnType<typeof setTimeout> | null = null;

    public toastService = signal<CartToastState>({
        visible: false,
        itemName: ''
    })

    public show(itemName: string, durationMS = 3000): void {
        if (this.hideTimeout) {
            clearTimeout(this.hideTimeout);
        }

        this.toastService.set({
            visible: true,
            itemName
        })

        this.hideTimeout = setTimeout(() => {
            this.hide();
        }, durationMS);
    }

    public hide(): void {
        if (this.hideTimeout) {
            clearTimeout(this.hideTimeout);
            this.hideTimeout = null;
        }

        this.toastService.update((current) => ({
            ...current,
            visible: false
        }));
    }
}