export interface CartItem {
    product: Product;
    quantity: number;
    [key: string]: any;
}