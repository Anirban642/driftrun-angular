import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
    title: 'DRIFTRUN — Good shoes for loose plans',
  },
  {
    path: 'drop',
    loadComponent: () =>
      import('./features/drop/drop.component').then((m) => m.DropComponent),
    title: 'The Drop — DRIFTRUN',
  },
  {
    path: 'preview',
    loadComponent: () =>
      import('./features/preview/preview.component').then((m) => m.PreviewComponent),
    title: 'Shoe Preview — DRIFTRUN',
  },
  {
    path: 'product/regular/:slug',
    loadComponent: () =>
      import('./features/regular-product/regular-product.component').then(
        (m) => m.RegularProductComponent
      ),
    title: 'Everyday Sneaker — DRIFTRUN',
  },
  {
    path: 'product/:slug',
    loadComponent: () =>
      import('./features/product/product.component').then((m) => m.ProductComponent),
    title: 'Offcut 01 — DRIFTRUN',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login.component').then((m) => m.LoginComponent),
    title: 'Sign In — DRIFTRUN',
  },
  {
    path: 'account',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/account/account.component').then((m) => m.AccountComponent),
    title: 'Orders — DRIFTRUN',
  },
  {
    path: 'order-confirmed/:orderId',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/order-confirmed/order-confirmed.component').then(
        (m) => m.OrderConfirmedComponent
      ),
    title: 'Order Confirmed — DRIFTRUN',
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./features/about/about.component').then((m) => m.AboutComponent),
    title: 'About — DRIFTRUN',
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('./features/faq/faq.component').then((m) => m.FaqComponent),
    title: 'FAQ & All-India Delivery — DRIFTRUN',
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./features/contact/contact.component').then((m) => m.ContactComponent),
    title: 'Contact — DRIFTRUN',
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./features/legal/privacy.component').then((m) => m.PrivacyComponent),
    title: 'Privacy Policy — DRIFTRUN',
  },
  {
    path: 'terms',
    loadComponent: () =>
      import('./features/legal/terms.component').then((m) => m.TermsComponent),
    title: 'Terms of Use — DRIFTRUN',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: '404 — DRIFTRUN',
  },
];
