import { Injectable, inject, signal, computed, effect } from "@angular/core";
import { AuthService } from "./auth.service";

export interface CartItem {
    id: string;
    name: string,
    price: number,
    quantity: number;
    image?: string;
    [key: string]: any;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private authService = inject(AuthService);
    private cartItemsSignal = signal<CartItem[]>([]);
    private cartItems = this.cartItemsSignal.asReadonly();

    public totalItems = computed (() =>
        this.cartItemsSignal().reduce((acc, item) => acc + item.quantity, 0)
    );

    public totalPrice = computed(() =>
        this.cartItemsSignal().reduce((acc, item) => acc + (item.price * item.quantity), 0)
    )

    constructor() {
        effect(() => {
            const user = this.authService.currentUser();

            if (user && user.id) {
                const savedCart = localStorage.getItem(`dayla_cart_${user.id}`);
                if (savedCart) {
                    try {
                        this.cartItemsSignal.set(JSON.parse(savedCart));
                    } catch (error) {
                        console.error('Error al parsear el carrito del usuario', error);
                        this.cartItemsSignal.set([]);
                    }
                } else {
                    this.cartItemsSignal.set([]);
                }
            } else {
                this.cartItemsSignal.set([]);
            }
        });

        effect(() => {
            const user = this.authService.currentUser();
            const items = this.cartItemsSignal();

            if (user && user.id) {
                localStorage.setItem(`dayla_cart_${user.id}`, JSON.stringify(items));
            }
        });
    }

    addToCart(item: CartItem): void {
        const user = this.authService.currentUser();

        if (!user) {
            console.warn('Se requiere iniciar sesion para gestionar el carrito');
            return;
        }

        this,this.cartItemsSignal.update(items => {
            const existing = items.findIndex(i => i.id === item.id)
            if (existing > -1) {
                const updated = [...items];
                updated[existing] = {
                    ...updated[existing],
                    quantity: updated[existing].quantity + (item.quantity || 1)
                };
                return updated;
            } else {
                return [...items, { ...item, quantity: item.quantity || 1 }];
            }
        });
    }

    removeFromCart(itemId: string): void {
        this.cartItemsSignal.update(items => items.filter(i => i.id !== itemId));
    }

    updateQuantity(itemId: string, quantity: number): void {
        if (quantity <= 0) {
            this.removeFromCart(itemId);
            return;
        }
        this.cartItemsSignal.update(items =>
            items.map(item => item.id === itemId ? { ...item, quantity } : item)
        );
    }

    clearCart(): void {
        const user = this.authService.currentUser();
        this.cartItemsSignal.set([]);
        if (user && user.id) {
            localStorage.removeItem(`dayla_cart-${user.id}`);
        }
    }
}