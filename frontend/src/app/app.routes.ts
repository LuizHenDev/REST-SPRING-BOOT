import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  {
    path: 'products',
    loadComponent: () =>
      import('./features/products/product-list/product-list').then(m => m.ProductListComponent),
  },
  {
    path: 'products/new',
    loadComponent: () =>
      import('./features/products/product-form/product-form').then(m => m.ProductFormComponent),
  },
  {
    path: 'products/:id/edit',
    loadComponent: () =>
      import('./features/products/product-form/product-form').then(m => m.ProductFormComponent),
  },
  {
    path: 'machines',
    loadComponent: () =>
      import('./features/machines/machine-list/machine-list').then(m => m.MachineListComponent),
  },
  {
    path: 'machines/new',
    loadComponent: () =>
      import('./features/machines/machine-form/machine-form').then(m => m.MachineFormComponent),
  },
  {
    path: 'machines/:id/edit',
    loadComponent: () =>
      import('./features/machines/machine-form/machine-form').then(m => m.MachineFormComponent),
  },
  {
    path: 'orders',
    loadComponent: () =>
      import('./features/production-orders/order-list/order-list').then(m => m.OrderListComponent),
  },
  {
    path: 'orders/new',
    loadComponent: () =>
      import('./features/production-orders/order-form/order-form').then(m => m.OrderFormComponent),
  },
  {
    path: 'orders/:id',
    loadComponent: () =>
      import('./features/production-orders/order-detail/order-detail').then(m => m.OrderDetailComponent),
  },
];
