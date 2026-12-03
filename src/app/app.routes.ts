import { DummyParentComponent } from './pages/dummy/dummyparent/dummyoneparent.component';
import { Routes } from '@angular/router';
import { anonGuard } from './guards/anon-guard';
import { authGuard } from './guards/auth.guard';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { productListResolver } from './pages/storefront/product-list-resolver';
import { productDetailResolver } from './pages/storefront/product-detail-resolver';

export const routes: Routes = [
    { path: '', component: LandingPageComponent, resolve: { productList: productListResolver } },
    { path: 'terms', loadComponent: () => import('./pages/terms/terms.component').then(m => m.TermsComponent) },
    { path: 'dummy', loadComponent: () => import('./pages/dummy/dummyparent/dummyoneparent.component').then(m => m.DummyParentComponent) },
    { path: 'starone', loadComponent: () => import('./pages/dummy/startone/startone.component').then(m => m.StarOnePComponent) },
    { path: 'user', loadComponent: () => import('./pages/dummy/user-contact-form/user-contact-form-parent/usercontactformparent.component').then(m => m.UserContactFormParentComponent) },
    { path: 'privacy-policy', loadComponent: () => import('./pages/privacy-policy/privacy-policy.component').then(m => m.PrivacypolicyComponent) },
    { path: 'payment-success/:id', loadComponent: () => import('./pages/order-summary/order-summary.component').then(m => m.OrderSummaryComponent) },
    { path: 'payment-failure', loadComponent: () => import('./pages/payments/payment-failiure/payment-failiure.component').then(m => m.PaymentFailiureComponent) },
    { path: 'order-detail/:slug', loadComponent: () => import('./pages/orderpay/orderpay.component').then(m => m.OrderPayComponent) },
    { path: 'setup-password', loadComponent: () => import('./pages/setup-password/setup-password.component').then(m => m.SetupPasswordComponent) },
    {
        path: 'account',
        canActivate: [anonGuard],
        loadComponent: () => import('./pages/auth/auth-layout.component').then(m => m.AuthLayoutComponent),
        children: [
            { path: '', redirectTo: 'login', pathMatch: 'full' },
            { path: 'login', loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent) },
            { path: 'signup', loadComponent: () => import('./pages/auth/sgnup/signup.component').then(m => m.SignupComponent) },
            { path: 'forget', loadComponent: () => import('./pages/auth/forget-pwd/forget-pwd.component').then(m => m.ForgetPwdComponent) }
        ]
    },
    { path: 'products', loadComponent: () => import('./pages/storefront/storefront-product-list/storefront-product-list.component').then((m) => m.StoreFrontProductListComponent), title: 'Shop — All Products', resolve: { productList: productListResolver }, },
    {
        path: 'products/:slug', loadComponent: () => import('./pages/storefront/storefront-product-detail/storefront-product-detail.component').then((m) => m.StoreFrontProductDetailComponent),
        resolve: { productDetail: productDetailResolver },
    },


    {
        path: 'dashboard',
        // providers can be used here fr route level
        loadComponent: () => import('./pages/dashboard/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./pages/dashboard/user-dashboard/user-dashboard').then(m => m.UserDashboardComponent),
                children: [
                    { path: '', loadComponent: () => import('./pages/dashboard/overview/overview.component').then(m => m.OverviewComponent), pathMatch: 'full' },
                    { path: 'profile', loadComponent: () => import('./pages/dashboard/profile/profile.component').then(m => m.ProfileComponent) },
                    { path: 'addresses', loadComponent: () => import('./shared/pages/my-address-component/my-address-component').then(m => m.MyAddressesComponent) },
                    { path: 'orders', loadComponent: () => import('./pages/dashboard/my-orders/myorders.component').then(m => m.MyordersComponent) },
                    { path: 'settings', loadComponent: () => import('./pages/dashboard/setting/setting.component').then(m => m.SettingComponent) },
                    // { path: 'home', loadComponent: () => import('./pages/landing-page/landing-page.component').then(m => m.LandingPageComponent) },
                    { path: 'active-plan', loadComponent: () => import('./pages/dashboard/active-plan/myactiveplan.component').then(m => m.MyAcivePlanComponent) },

                ]
            }
        ]
    },

    {
        path: 'checkout',
        loadComponent: () => import('./pages/checkout/checkout-layout/checkout-layout.componeent').then(m => m.CheckoutLayoutComponent),
        children: [
            { path: '', loadComponent: () => import('./pages/checkout/checkout-new/checkout-new.component').then((m) => m.CheckoutNewComponent) },
        ]
    },

    { path: '404', loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotfoundComponent) },
    { path: '**', loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotfoundComponent) }

];
