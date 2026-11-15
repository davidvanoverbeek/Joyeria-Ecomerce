export interface Jewel {
    id?: string;
    _id?: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    stock?: number;
    category?: 'Anillos' | 'Collares' | 'Pendientes' | 'Pulseras' | string;
    [key: string]: any;
}