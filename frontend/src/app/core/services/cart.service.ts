import { Injectable, signal, computed, effect } from "@angular/core";
import { Jewel } from "../models/ecomerce.models";

export interface CartItem {
    product: Jewel;
    quantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private readonly STORAGE_KEY = 'jewel-cart';
    private cartItemsSignal = signal<CartItem[]>(this.loadStorage());

    cartItems = this.cartItemsSignal.asReadonly();
    totalItems = computed(() => this.cartItemsSignal().reduce((acc, i) => acc + i.quantity, 0));
    totalPrice = computed(() => this.cartItemsSignal().reduce((acc, i) => acc + (i.product.price * i.quantity), 0));

    constructor() {
        effect(() => localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.cartItemsSignal())));
    }

    private loadStorage(): CartItem[] {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            return [];
        }
    }

    addToCart(product: Jewel): void {
        const items = this.cartItemsSignal();
        const index = items.findIndex(i => i.product.id == product.id);

        if (index > -1) {
            const existing = items[index];

            if (existing.quantity < product.stock) {
                const updated = [...items];
                updated[index] = {
                    ...existing,
                    quantity: existing.quantity + 1
                };
                this.cartItemsSignal.set(updated);
            }
        } else if (product.stock > 0) {
            this.cartItemsSignal.set([...items, {product, quantity: 1}]);
        }
        
    }

    decrementQuantity(productId: string): void {
        const items = this.cartItemsSignal();
        const index = items.findIndex(i => i.product.id === productId);

        if (index > -1) {
            const updated = [...items];
        
            if (updated[index].quantity > 1) {
                updated[index].quantity--;
                this.cartItemsSignal.set(updated);
            } else {
                this.removeFromCart(productId);
            }
        }
    }

    removeFromCart(productId: string): void {
        this.cartItemsSignal.update(items => items.filter(i => i.product.id !== productId));
    }

    clearCart(): void {
        this.cartItemsSignal.set([]);
    }
}