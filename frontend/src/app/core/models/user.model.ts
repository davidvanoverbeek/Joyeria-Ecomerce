
export interface User {
    id?: string;
    _id?: string;
    email: string;
    name: string;
    surname?: string;
    password?: string;
    role: 'ADMIN' | 'USER';
    token?: string;
    createdAt?: string;
}

export interface AuthCredentials {
    email: string;
    password?: string;
    [key: string]: any;
}

export interface AuthResponse {
    token: string;
    user: User;
}