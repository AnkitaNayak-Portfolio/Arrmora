import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchMe } from './store/authSlice';
import { fetchCart } from './store/cartSlice';
import { fetchWishlist } from './store/wishlistSlice';

import CustomerLayout from './components/CustomerLayout';
import HomePage from './pages/Home/HomePage';
import InfoPage from './pages/Static/InfoPage';
import AboutPage from './pages/Static/AboutPage';

const ShopPage = lazy(() => import('./pages/Shop/ShopPage'));
const CategoriesPage = lazy(() => import('./pages/Shop/CategoriesPage'));
const ProductDetailPage = lazy(() => import('./pages/Product/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/Cart/CartPage'));
const WishlistPage = lazy(() => import('./pages/Cart/WishlistPage'));
const CheckoutPage = lazy(() => import('./pages/Checkout/CheckoutPage'));
const LoginPage = lazy(() => import('./pages/Auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/Auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/Auth/ForgotPasswordPage'));
const AccountPage = lazy(() => import('./pages/Account/AccountPage'));

const AdminLoginPage = lazy(() => import('./pages/Admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./pages/Admin/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/Admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/Admin/AdminProductsPage'));
const AdminOrdersPage = lazy(() => import('./pages/Admin/AdminOrdersPage'));
const AdminCategoriesPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminInventoryPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminInventoryPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminCouponsPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminCouponsPage }))
);
const AdminCmsPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminCmsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminReportsPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminReturnsPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminReturnsPage }))
);
const AdminContactsPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminContactsPage }))
);
const AdminReviewsPage = lazy(() =>
  import('./pages/Admin/AdminOtherPages').then((m) => ({ default: m.AdminReviewsPage }))
);

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchMe());
    dispatch(fetchCart());
    dispatch(fetchWishlist());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-16 text-center text-sm">Loading ARRMORA...</div>}>
        <Routes>
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ForgotPasswordPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<InfoPage type="contact" />} />
            <Route path="/faq" element={<InfoPage type="faq" />} />
            <Route path="/privacy-policy" element={<InfoPage type="privacy" />} />
            <Route path="/terms" element={<InfoPage type="terms" />} />
            <Route path="/shipping-policy" element={<InfoPage type="shipping" />} />
            <Route path="/return-policy" element={<InfoPage type="returns" />} />
            <Route
              path="*"
              element={
                <div className="py-24 text-center">
                  <h1 className="font-editorial text-5xl mb-3">404</h1>
                  <p className="text-sm text-[#6E6D68]">Page not found.</p>
                </div>
              }
            />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="returns" element={<AdminReturnsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="cms" element={<AdminCmsPage />} />
            <Route path="contacts" element={<AdminContactsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
