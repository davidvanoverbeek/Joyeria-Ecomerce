import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'catalog',
        pathMatch: 'full'
    },
    {
        path: 'catalog',
        loadComponent: () => import('./features/catalog/catalog.component')
            .then(m => m.CatalogComponent)
    },
    {
        path: 'catalog/:id',
        loadComponent: () => import('./features/product-detail/product-detail.component')
            .then(m => m.ProductDetailComponent)
    },
    {
        path: '',
        loadComponent: () => import('./features/cart/cart.component')
            .then(m => m.CartComponent)
    },
    {
        path: '**',
        redirectTo: 'catalog'
    }
];
