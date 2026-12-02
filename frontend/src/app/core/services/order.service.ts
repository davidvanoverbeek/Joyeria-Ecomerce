import { Injectable, inject, signal, computed, effect } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, tap, catchError, throwError, map, of } from "rxjs";
import { AuthService } from "./auth.service";
import { CartService } from "./cart.service";
import {
    Order,
    CheckoutPayload,
    CheckoutResponse,
    OrdersListResponse
} from "../models/order.model";
import { TranslationService } from "./translation.service";
import { ToastService } from "./toast.service";

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private cartService = inject(CartService);
    private toastService = inject(ToastService);
    public translationService = inject(TranslationService);

    private readonly ordersApiUrl = 'http://localhost:3000/api/orders';
    private readonly checkoutPayUrl = 'http://localhost:3000/api/checkout/pay';

    private ordersSignal = signal<Order[]>([]);
    private loadingSignal = signal<boolean>(false);
    private errorsSignal = signal<string | null>(null);
    private lastLoadedUserKey: string | null = null;

    public orders = this.ordersSignal.asReadonly();
    public isLoading = this.loadingSignal.asReadonly();
    public error = this.errorsSignal.asReadonly();

    public hasOrders = computed(() => this.ordersSignal().length > 0);
    public totalSpent = computed(() => 
        this.ordersSignal().reduce((acc, order) => acc + (Number(order.totalAmount) || 0), 0)
    );

    constructor() {
        effect(() => {
            const user = this.authService.currentUser();
            const userKey =
                user?.id != null
                    ? String(user.id)
                    : (user as any)?._id
                        ? String((user as any)._id)
                        : null;
            
            if (!userKey) {
                this.lastLoadedUserKey = null;
                this.ordersSignal.set([]);
                this.errorsSignal.set(null);
                return;
            }

            if (userKey !== this.lastLoadedUserKey) {
                this.lastLoadedUserKey = userKey;
                this.loadMyOrders();
            }
        });
    }

    public loadMyOrders(): void {
        if (!this.authService.currentUser()) {
            this.ordersSignal.set([]);
            return;
        }

        this.loadingSignal.set(true);
        this.errorsSignal.set(null);

        this.http.get<OrdersListResponse>(this.ordersApiUrl).subscribe({
            next: (res) => {
                const list = Array.isArray(res?.orders) ? res.orders : [];
                this.ordersSignal.set(list);
                this.loadingSignal.set(false);
            },
            error: (err) => {
                console.error('Error cargando el historial de pedidos:', err);
                this.errorsSignal.set(
                    err?.error?.message || 'No se pudieron cargar tus pedidos anteriores.'
                );
                this.loadingSignal.set(false);
            }
        });
    }

    public getOrderById(orderId: string): Observable<Order | null> {
        const cleanId = String(orderId ?? '').trim();
        if (!cleanId) return of(null);

        const cached = this.ordersSignal().find((o) => String(o.id) === cleanId);
        if (cached) return of(cached);

        return this.http.get<{ order?: Order }>(`${this.ordersApiUrl}/${cleanId}`).pipe(
                tap((res) => {
                    const order = res?.order;
                    if (order) {
                        this.ordersSignal.update((current) => {
                            const exists = current.some((o) => String(o.id) === String(order.id));
                            return exists ? current : [order, ...current];
                        });
                    }
                }),
                map((res) => res?.order ?? null),
                catchError((err) => {
                    console.error('Error obteniendo el pedido:', err);
                    return of(null);
                })
            );
    }

    public deleteOrder(orderId: string | number): Observable<void> {
        const rawId = String(orderId ?? '').trim();
        if (!rawId) {
            this.toastService.showError(undefined, 'toast.genericError');
            return throwError(() => new Error('Order ID missing'));
        }

        const cleanId = encodeURIComponent(String(orderId ?? '').trim());
        this.errorsSignal.set(null);

        return this.http.delete<void>(`${this.ordersApiUrl}/${cleanId}`).pipe(
            tap(() => {
                this.ordersSignal.update((current) =>
                    current.filter(
                        (order) => 
                            String(order.id) !== String(orderId) &&
                            String((order as any)._id) !== String(orderId)
                    )
                );
            }),
            catchError((err) => {
                console.error('Error eliminando el pedido:', err);
                this.errorsSignal.set('No se pudo eliminar el pedido. Intentalo de nuevo.');
                this.toastService.showError(err, 'toast.genericError');
                return throwError(() => err);
            })
        );
    }

    public checkout(payload: CheckoutPayload): Observable<CheckoutResponse> {
        this.loadingSignal.set(true);
        this.errorsSignal.set(null);

        const normalizedPayload: CheckoutPayload = {
            ...payload,
            shippingAddress: payload.shippingAddress ?? payload.customer
        };

        return this.http.post<CheckoutResponse>(this.checkoutPayUrl, normalizedPayload).pipe(
            tap((res) => {
                if (res?.order) {
                    this.ordersSignal.update((current) => [res.order, ...current]);
                }

                this.cartService.markCartAsCleared();
                this.loadingSignal.set(false);
            }),
            catchError((err) => {
                console.error('Error al finalizar la compra:', err);
                const message =
                    err?.error?.message ||'No se ha podido completar el pago. Inténtalo de nuevo.';
                    this.errorsSignal.set(message);
                    this.loadingSignal.set(false);
                    return throwError(() => err);
            })
        )
    }
}