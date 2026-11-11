import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./features/home/home.component')
            .then(m => m.HomeComponent)
    },
    {
        path: 'catalog',
        loadComponent: () => import('./features/catalog/catalog.component')
            .then(m => m.CatalogComponent)
    },
    {
        path: 'catalog/:id',
        loadComponent: () => import('./features/catalog/jewel-detail/jewel-detail.component')
            .then(m => m.JewelDetailComponent)
    },
    {
        path: 'admin/jewels',
        canActivate: [adminGuard],
        children: [
            {
                path: 'jewels',
                loadComponent: () => import('./features/admin/admin-jewels/admin-jewels.components')
                .then(m => m.AdminJewelsComponent)
            },
            {
                path: 'users',
                loadComponent: () => import('./features/admin/admin-users/admin-users.components')
                .then(m => m.AdminUsersComponent)
            },
            {
                path: '',
                redirectTo: 'jewels',
                pathMatch: 'full'
            }
        ]
    },
    {
        path: 'login',
        component: LoginComponent

    },
    {
        path: 'signup',
        loadComponent: () => import('./features/auth/signup/signup.component')
            .then(m => m.SignupComponent)
    },
    {
        path: 'cart',
        canActivate: [authGuard],
        loadComponent: () => import('./features/cart/cart.component')
            .then(m => m.CartComponent)
    },
    {
        path: '**',
        redirectTo: ''
    },
];
