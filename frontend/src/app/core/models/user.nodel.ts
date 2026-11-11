export interface User {
    id?: string;
    email: string;
    name: string;
    password: string;
    role: 'admin' | 'user';
    token?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}