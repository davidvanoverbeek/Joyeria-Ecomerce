export interface Jewel {
    id?: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    stock: number;
    category: 'Anillos' | 'Collares' | 'Pendientes' | 'Pulseras' | string;
}