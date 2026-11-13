export interface Product {
    id?: string;
    _id?: string; // Soporte para MongoDB y Node.js
    name: string;
    price: number;
    imageUrl?: string;
    category?: string;
    stock?: number;
    [key: string]: any
}