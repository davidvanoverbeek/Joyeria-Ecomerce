import { Injectable, inject, signal, computed, effect } from "@angular/core";
import { AuthService } from "./auth.service";
import { Product } from "../models/product.model";
import { CartItem } from "../models/cart-item.model";

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private authService = inject(AuthService);
    private cartItemsSignal = signal<CartItem[]>([]);
    public cartItems = this.cartItemsSignal.asReadonly();

    public totalItems = computed (() =>
        this.cartItemsSignal().reduce((acc, item) => acc + item.quantity, 0)
    );

    public totalPrice = computed(() =>
        this.cartItemsSignal().reduce((acc, item) => {
            const price = Number(item.product?.price) || 0;
            const qty = Number(item.quantity) || 0;
            return acc + (price * qty);
        }, 0)
    )

    constructor() {
        // Carga o limpiar el carrito automaticamente segun el usuario activo
        effect(() => {
            const user = this.authService.currentUser();
            const userKey = user?.id || (user as any)?.id || user?.email;

            if (userKey) {
                const savedCart = localStorage.getItem(`dayla_cart_${userKey}`);
                if (savedCart) {
                    try {
                        this.cartItemsSignal.set(JSON.parse(savedCart));
                    } catch (error) {
                        this.cartItemsSignal.set([]);
                    }
                } else {
                    this.cartItemsSignal.set([]);
                }
            } else {
                this.cartItemsSignal.set([]); // Se vacia el carrito al cerrar sesion
            }
        });

        // Guarda los cambiosautomaticamente en la clave personal del usuario
        effect(() => {
            const user = this.authService.currentUser();
            const userKey = user?.id || (user as any)?.id || user?.email;
            const currentItems = this.cartItemsSignal();

            if (userKey) {
                localStorage.setItem(`dayla_cart_${userKey}`, JSON.stringify(currentItems));
            }
        });
    }

    addToCart(product: Product, quantity: number = 1): void {
        const user = this.authService.currentUser();

        if (!user) {
            console.warn('Inicia sesion para añadir joyas a tu cesta personal.');
            return;
        }

        const productId = product.id || (product as any)._id;

        this,this.cartItemsSignal.update(items => {
            const existing = items.findIndex(
                i => (i.product.id || (i.product as any)._id) == productId
            );

            if (existing > -1) {
                const updated = [...items];
                updated[existing] = {
                    ...updated[existing],
                    quantity: updated[existing].quantity * quantity
                };
                return updated;
            }
            return [...items, { product, quantity }];
        });
    }

    decrementQuantity(productId: string): void {
        this.cartItemsSignal.update(items => {
            const existing = items.findIndex(
                i => (i.product.id || (i.product as any)._id) === productId
            );

            if (existing === -1) return items;

            const currentItem = items[existing];
            if (currentItem.quantity <= 1) {
                return items.filter((_, idx) => idx !== existing);
            }

            const updated = [...items];
            updated[existing] = {
                ...currentItem,
                quantity: currentItem.quantity - 1
            };
            return updated;
        });
    }

    removeFromCart(productId: string): void {
        this.cartItemsSignal.update(items => 
            items.filter(i => (i.product.id || (i.product as any)._id ) !== productId)
        );
    }

    incrementQuantity(productId: string): void {
        this.cartItemsSignal.update(items => {
            const existing = items.findIndex(
                i => (i.product.id || (i.product as any)._id === productId)
            )

            if (existing === -1) return items;
            
            const currentItem = items[existing];
            const updated = [...items];
            updated[existing] = {
                ...currentItem,
                quantity: currentItem.quantity + 1
            };
            return updated;
        });
    }

    updateQuantity(itemId: string, quantity: number): void {
        if (quantity <= 0) {
            this.removeFromCart(itemId);
            return;
        }
        this.cartItemsSignal.update(items =>
            items.map(item => {
                const currentId = item.product.id || (item.product as any)._id;
                return currentId === itemId ? { ...item, quantity } : item;
            })
        );
    }

    clearCart(): void {
        const user = this.authService.currentUser();
        const userKey = user?.id || (user as any)?._id ||user?.email;
        this.cartItemsSignal.set([]);
        if (userKey) {
            localStorage.removeItem(`dayla_cart-${userKey}`);
        }
    }
}