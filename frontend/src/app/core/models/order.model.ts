export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderProductSummary {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
    category?: string;
}

export interface OrderItem {
    productId: string;
    product: OrderProductSummary;
    quantity: number;
    subtotal: number;
}

export interface OrderCustomaerInfo {
    fullName: string;
    email: string;
    phone?: string;
    address: string;
    city: string;
    postalCode: string;
    country?: string;
}

export interface Order {
    id: string;
    userKey: string;
    createdAt: string;
    status: OrderStatus;
    paymentMethod: string;
    customer: OrderCustomaerInfo;
    notes?: string;
    items: OrderItem[];
    totalItems: number;
    totalAmount: number;
}

export interface CheckoutPayload {
    customer: OrderCustomaerInfo;
    shippingAddress?: Partial<OrderCustomaerInfo>;
    paymentMethod?: string;
    notes?: string;
}

export interface CheckoutResponse {
    message?: string;
    order: Order;
    items?: unknown[];
}

export interface OrdersListResponse {
    orders: Order[];
}

export interface SingleOrderResponse {
    order: Order;
}
