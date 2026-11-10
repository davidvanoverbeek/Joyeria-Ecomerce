export interface User {
    id?: string;
    email: string;
    name: string;
    role: 'admin' | 'user';
    token?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}