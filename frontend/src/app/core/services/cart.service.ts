import { Injectable, inject, signal, computed, effect } from "@angular/core";
import { AuthService } from "./auth.service";
import { Product } from "../models/product.model";
import { CartItem } from "../models/cart-item.model";
import { HttpClient } from "@angular/common/http";
import { CartToastService } from "./cart-toast.service";

interface CartApiResponse {
    items: CartItem[];
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private cartToastService = inject(CartToastService);

    private readonly apiUrl = 'http://localhost:3000/api/cart';
    private cartItemsSignal = signal<CartItem[]>([]);
    private lastLoadedUserKey: string | null = null;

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
            const userKey = user?.id != null ? String(user.id) : (user as any)?._id ? String((user as any)?.id) : null;

            if (!userKey) {
                this.lastLoadedUserKey = null;
                this.cartItemsSignal.set([]);
                return;
            }

            if (userKey !== this.lastLoadedUserKey) {
                this.lastLoadedUserKey = userKey;
                this.loadCartFromBackend();
            }
        });
    }

    private getProductId(product: Product | any): string {
        return String(product.id ?? product._id ?? '').trim();
    }

    private getCartItemId(item: CartItem | any): string {
        return String(
            item?.productId ??
            item?.product?.id ??
            item?.product?._id ??
            item?.id ??
            ''
        ).trim();
    }

    public loadCartFromBackend(): void {
        this.http.get<CartApiResponse>(this.apiUrl).subscribe({
            next: (res) => {
                this.cartItemsSignal.set(Array.isArray(res.items) ? res.items : []);
            },
            error: (err) => {
                console.error('Error cargando el carrito desde el servidor:', err);
            }
        });
    }

    addToCart(product: Product, quantity: number = 1): void {
        const user = this.authService.currentUser();

        if (!user) {
            console.warn('Inicia sesion para añadir joyas a tu cesta personal.');
            return;
        }

        const qty = Number(quantity) || 1;
        const productId = this.getProductId(product);

        this.http
            .post<CartApiResponse>(`${this.apiUrl}/items`, {
                productId,
                product,
                name: product.name,
                price: product.price,
                imageUrl: (product as any).imageUrl ?? (product as any).image ?? '',
                quantity: qty
            })
            .subscribe({
                next: (res) => {
                    this.cartItemsSignal.set(res.items);
                    this.cartToastService.show(product.name);
                },
                error: (err) => console.error('Error al añadir añ carrito:', err)
            });
    }

    incrementQuantity(productId: string): void {
        const cleanId = String(productId).trim();
        const target = this.cartItemsSignal().find(
            (i) => this.getCartItemId(i) === cleanId
        );

        if (!target) {
            console.warn('No se encontro el item para incrementar:', cleanId, this.cartItemsSignal());
            return;
        };

        this.updateQuantity(cleanId, (Number(target.quantity) || 0) + 1);
    }

    decrementQuantity(productId: string): void {
        const cleanId = String(productId).trim();
        const target = this.cartItemsSignal().find(
            (i) => this.getCartItemId(i) === cleanId
        );
        
        if (!target) {
            console.warn('No se encontro el item para decrementar:', cleanId, this.cartItemsSignal());
            return;
        };

        this.updateQuantity(productId, (Number(target.quantity) || 0) - 1);
    }

    updateQuantity(itemId: string, quantity: number): void {
        const cleanId = String(itemId);

        if (quantity <= 0) {
            this.removeFromCart(cleanId);
            return
        }

        this.http
            .patch<CartApiResponse>(`${this.apiUrl}/items/${cleanId}`, { quantity })
            .subscribe({
                next: (res) => this.cartItemsSignal.set(res.items),
                error: (err) => console.error('Error al actualizar cantidad:', err)
            });
    }

    removeFromCart(productId: string): void {
        const cleanId = String(productId);

        this.http
            .delete<CartApiResponse>(`${this.apiUrl}/items/${cleanId}`)
            .subscribe({
                next: (res) => this.cartItemsSignal.set(res.items),
                error: (err) => console.error('Error al eliminar producto del carrito:', err)
            });
    }

    markCartAsCleared(): void {
        this.cartItemsSignal.set([]);
    }

    clearCart(): void {
        this.http.delete<CartApiResponse>(this.apiUrl).subscribe({
            next: (res) => this.cartItemsSignal.set(res.items ?? []),
            error: (err) => console.error('Error al vaciar el carrito:', err)
        });
    }
}