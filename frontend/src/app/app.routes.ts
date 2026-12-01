import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { LayoutComponent } from './shared/layout/layout.component';

export const routes: Routes = [
    {
        path: '',
        component: LayoutComponent,
        children: [
            {
                path: '',
                loadComponent: () => import('./features/home/home.component')
                    .then(m => m.HomeComponent)
            },
            {
                path: 'home',
                redirectTo: '',
                pathMatch: 'full'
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
                path: 'cart',
                canActivate: [authGuard],
                loadComponent: () => import('./features/cart/cart.component')
                    .then(m => m.CartComponent)
            },
            {
                path: 'checkout',
                canActivate: [authGuard],
                loadComponent: () => import('./features/cart/checkout/checkout.component')
                    .then(m => m.CheckoutComponent)
            },
            {
                path: 'orders',
                canActivate: [authGuard],
                loadComponent: () => import('./features/my-orders/my-orders.component')
                    .then(m => m.MyOrdersComponent) 
            },
            {
                path: 'login',
                loadComponent: () => import('./features/auth/login/login.component')
                    .then(m => m.LoginComponent)
            },
            {
                path: 'signup',
                loadComponent: () => import('./features/auth/signup/signup.component')
                    .then(m => m.SignupComponent)
            },
            {
                path: 'admin',
                canActivate: [adminGuard],
                children: [
                    {
                        path: 'jewels',
                        loadComponent: () => import('./features/admin/admin-jewel/admin-jewel.component')
                            .then(m => m.AdminJewelComponent)
                    },
                    {
                        path: 'users',
                        loadComponent: () => import('./features/admin/admin-user/admin-user.component')
                            .then(m => m.AdminUsersComponent)
                    },
                    {
                        path: '',
                        redirectTo: 'jewels',
                        pathMatch: 'full'
                    }
                ]
            }
        ]
    },
    {
        path: '**',
        redirectTo: ''
    }
];
