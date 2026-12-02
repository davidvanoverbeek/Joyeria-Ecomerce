import { HttpClient } from "@angular/common/http";
import { Injectable, computed, effect, inject, signal } from "@angular/core";
import { CartItem } from "../models/cart-item.model";
import { Product } from "../models/product.model";
import { AuthService } from "./auth.service";
import { ToastService } from "./toast.service";
import { TranslationService } from "./translation.service";

interface CartApiResponse {
    items: CartItem[];
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private toastService = inject(ToastService);
    private translationService = inject(TranslationService);

    private readonly apiUrl = '/api/cart';
    private cartItemsSignal = signal<CartItem[]>([]);
    private lastLoadedUserKey: string | null = null;

    public cartItems = this.cartItemsSignal.asReadonly();

    public totalItems = computed (() =>
        this.cartItemsSignal().reduce((acc, item) => acc + (Number(item.quantity) || 0), 0)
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
            const user = this.authService.currentUser() as any;
            const rawId = user?.id ?? user?._id ?? null;
            const userKey = rawId != null ? String(rawId) : null;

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
                this.toastService.showError(err, 'toast.genericError');
            }
        });
    }

    addToCart(product: Product, quantity: number = 1): void {
        const user = this.authService.currentUser();

        if (!user) {
            this.toastService.showInfo(
                'toast.errorTitle',
                this.translationService.translate('toast.unauthorized'),
                { labelKey: 'nav.login', route: '/login' }
            );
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
                    this.cartItemsSignal.set(Array.isArray(res?.items) ? res.items : []);
                    this.toastService.showInfo(
                        'cart.addedToastTitle',
                        `${product.name} ${this.translationService.translate('cart.addedToastMessage')}`,
                        { labelKey: 'cart.viewCart', route: '/cart' }
                    );
                },
                error: (err) => {
                    console.error('Error al añadir añ carrito:', err);
                    this.toastService.showError(err, 'toast.genericError');
                }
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
                next: (res) => this.cartItemsSignal.set(Array.isArray(res?.items) ? res.items : []),
                error: (err) => {
                    console.error('Error al actualizar cantidad:', err);
                    this.toastService.showError(err, 'toast.genericError');
                }
            });
    }

    removeFromCart(productId: string): void {
        const cleanId = String(productId);

        this.http
            .delete<CartApiResponse>(`${this.apiUrl}/items/${cleanId}`)
            .subscribe({
                next: (res) => this.cartItemsSignal.set(Array.isArray(res?.items) ? res.items : []),
                error: (err) => {
                    console.error('Error al eliminar producto del carrito:', err);
                    this.toastService.showError(err, 'toast.genericError');
                }
            });
    }

    markCartAsCleared(): void {
        this.cartItemsSignal.set([]);
    }

    clearCart(): void {
        this.http.delete<CartApiResponse>(this.apiUrl).subscribe({
            next: (res) => this.cartItemsSignal.set(Array.isArray(res?.items) ? res.items : []),
            error: (err) => {
                console.error('Error al vaciar el carrito:', err);
                this.toastService.showError(err, 'toast.genericError');
            }
        });
    }
}