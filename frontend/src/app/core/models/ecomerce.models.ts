export interface Jewel {
    id: string,
    name: string,
    description: string,
    price: number,
    imageUrl: string,
    stock: number,
    category: string
}

export interface User {
    id?: string;
    email: string;
    name: string;
    surname?: string;
    role: 'admin' | 'user' | string;
    token?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface PaginatedResponse<T> {
    data: T[];
    entities: T[];
    total: number;
    page: number;
    limit: number;
}

export interface Country { id: string; name: string; isoCode: string; }
export interface Comunity { id: string; name: string; }
export interface Province { id: string; name: string; comunityId: string; }

export interface AuthCredentials {
    email: string;
    password?: string;
    [key: string]: any;
}
