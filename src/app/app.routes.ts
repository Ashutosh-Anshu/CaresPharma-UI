import { Routes } from "@angular/router";
import { authRoutes } from "./features/auth/routes";
import { LayoutComponent } from "./core/layout/layout.component";
import { AuthGuard, redirectIfAuthenticatedGuard } from "./core/guards";
import { InvoiceManagementComponent } from "./features/invoice-management";
import { GenerateInvoiceComponent } from "./features/invoice-management/generate-invoice";

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'pricing', title: 'Pricing', loadComponent: () => import('./features/pricing').then(m => m.PricingComponent), canActivate: [redirectIfAuthenticatedGuard] },
      {
        path: 'account',
        canActivateChild: [redirectIfAuthenticatedGuard],
        children: authRoutes
      },
      { path: '', title: 'Home', loadComponent: () => import('./core/home').then(m => m.HomeComponent), pathMatch: 'full' },
      { path: 'home', title: 'Home', loadComponent: () => import('./core/home').then(m => m.HomeComponent) },
      { path: 'services', title: 'Services', loadComponent: () => import('./core/home').then(m => m.HomeComponent) },
      { path: 'about', title: 'About', loadComponent: () => import('./core/home').then(m => m.HomeComponent) },
      { path: 'contact', title: 'Contact', loadComponent: () => import('./core/home').then(m => m.HomeComponent) },
      {
        path: 'owner-dashboard',
        title: 'Owner Dashboard',
        loadComponent: () => import('./features/dashboard/owner/owner-dashboard.component').then(m => m.OwnerDashboardComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'manage-stores',
        title: 'Manage Stores',
        loadComponent: () => import('./features/store-management/store-management.component').then(m => m.StoreManagementComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'generate-invoice',
        title: 'Generate Invoice',
        component: GenerateInvoiceComponent,
        canActivate: [AuthGuard]
      },
      {
        path: 'generate-invoice/new',
        title: 'Generate Invoice',
        component: GenerateInvoiceComponent,
        canActivate: [AuthGuard]
      },
      {
        path: 'billing-management',
        title: 'Billing Management',
        loadComponent: () => import('./features/billing').then(m => m.BillingComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'inventory-management',
        canActivate: [AuthGuard],
        children: [
          {
            path: 'current-stock',
            title: 'Current Stock',
            loadComponent: () => import('./features/inventory-management/current-stock/inventory.component').then(m => m.InventoryComponent)
          },
          {
            path: 'medicine-catalog',
            title: 'Medicine Catalog',
            loadComponent: () => import('./features/inventory-management/medicine-catalog/medicine-catalog.component').then(m => m.MedicineCatalogComponent)
          }
        ]
      },
      {
        path: 'purchases',
        title: 'Purchases',
        loadComponent: () => import('./features/purchases').then(m => m.PurchasesComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'sales-history',
        title: 'Sales History',
        component: InvoiceManagementComponent,
        canActivate: [AuthGuard]
      },
      {
        path: 'reports',
        title: 'Reports & Analytics',
        loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'super-admin',
        loadChildren: () => import('./features/dashboard/super-admin/super-admin.routes').then(m => m.superAdminRoutes)
      },
    ]
  },
  { path: 'payment-management', title: 'Payment Management', loadChildren: () => import('./features/payment-management').then(m => m.PaymentManagementModule) },
  { path: "**", redirectTo: "/" },
];
