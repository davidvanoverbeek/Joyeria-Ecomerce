import { Injectable, signal, computed, effect } from "@angular/core";
import { JewerlyItem } from "../models/ecomerce.models";

export interface CartItem {
    product: JewerlyItem;
    quantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private readonly STORAGE_KEY = 'jewel-cart';

    private loadFromStorage(): CartItem[] {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error al recuperar el carrito del almacenamiento local:', error);
            return [];
        }
    }

    private cartItemsSignal = signal<CartItem[]>(this.loadFromStorage());

    cartItems = this.cartItemsSignal.asReadonly();

    totalItems = computed(() =>
        this.cartItemsSignal().reduce((acc, item) => acc + item.quantity, 0)
    );

    totalPrice = computed(() => 
        this.cartItemsSignal().reduce((acc, item) => acc + (item.product.price * item.quantity), 0)
    );

    constructor() {
        effect(() => {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.cartItemsSignal()));
        });
    }

    addToCart(product: JewerlyItem): void {
        const currentItems = this.cartItemsSignal();
        const existingItemIndex = currentItems.findIndex(item => item.product.id == product.id);

        if (existingItemIndex > -1) {
            const existingItem = currentItems[existingItemIndex];

            if (existingItem.quantity < product.stock) {
                const updatedItems = [...currentItems];
                updatedItems[existingItemIndex] = {
                    ...existingItem,
                    quantity: existingItem.quantity + 1
                };
                this.cartItemsSignal.set(updatedItems);
                console.log(`Cantidad actualizada para ${product.name}: ${existingItem.quantity + 1}`);
            } else {
                console.warn(`[Inventario] Stock máximo alcanzado para: ${product.name}`);
            }
        } else {
            if (product.stock > 0) {
                this.cartItemsSignal.set([...currentItems, {product, quantity: 1}]);
                console.log(`Producto añadido a la cesta por primera vez: ${product.name}`);
            }
        }
    }

    decrementQuantity(productId: string): void {
    const currentItems = this.cartItemsSignal();
    const existingItemIndex = currentItems.findIndex(item => item.product.id === productId);

    if (existingItemIndex > -1) {
        const updatedItems = [...currentItems];
        const currentQty = updatedItems[existingItemIndex].quantity;

        if (currentQty > 1) {
            // Reducimos estrictamente en 1 unidad
            updatedItems[existingItemIndex] = {
                ...updatedItems[existingItemIndex],
                quantity: currentQty - 1
            };
                this.cartItemsSignal.set(updatedItems);
            } else {
        // Si llega a cero, eliminamos la pieza por completo de la cesta
                this.removeFromCart(productId);
            }
        }
    }

    removeFromCart(productId: string): void {
        this.cartItemsSignal.update(items => items.filter(item => item.product.id !== productId));
    }

    clearCart(): void {
        this.cartItemsSignal.set([]);
    }
}