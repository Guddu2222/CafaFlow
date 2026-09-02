import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setUser, setAuthLoading, logout } from './store/authSlice';
import { authApi } from './services/authApi';
import { ToastProvider } from './components/ui/Toast';
import { TableProvider } from './context/TableContext';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { CustomerLayout } from './layouts/CustomerLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AboutPage } from './pages/AboutPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminSettings } from './pages/AdminSettings';
import { ProfilePage } from './pages/ProfilePage';
import { ForbiddenPage, NotFoundPage } from './pages/ForbiddenPage';

import { CustomerMenuPage } from './pages/CustomerMenuPage';
import { MenuItemDetailPage } from './pages/MenuItemDetailPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminMenuPage } from './pages/admin/AdminMenuPage';
import { CreateMenuItemPage } from './pages/admin/CreateMenuItemPage';
import { EditMenuItemPage } from './pages/admin/EditMenuItemPage';

// Phase 3 Pages
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CustomerOrdersPage } from './pages/CustomerOrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';

// Phase 4 Pages
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { PaymentFailedPage } from './pages/PaymentFailedPage';
import { CustomerPaymentsPage } from './pages/CustomerPaymentsPage';
import { InvoiceViewPage } from './pages/InvoiceViewPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';

// Phase 5 Pages
import { QrLandingPage } from './pages/QrLandingPage';
import { CustomerReservationsPage } from './pages/CustomerReservationsPage';
import { CustomerMyReservationsPage } from './pages/CustomerMyReservationsPage';
import { KitchenDisplayPage } from './pages/KitchenDisplayPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AdminTablesPage } from './pages/admin/AdminTablesPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { OperationsDashboardPage } from './pages/admin/OperationsDashboardPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const App: React.FC = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const response = await authApi.getMe();
        if (response.success && response.data?.user) {
          dispatch(setUser(response.data.user));
        } else {
          dispatch(logout());
        }
      } catch (err) {
        dispatch(logout());
      } finally {
        dispatch(setAuthLoading(false));
      }
    };

    initAuth();
  }, [dispatch]);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <TableProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/menu" element={<CustomerMenuPage />} />
                <Route path="/menu/:slug" element={<MenuItemDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/qr/table/:token" element={<QrLandingPage />} />
                <Route path="/reservations" element={<CustomerReservationsPage />} />
              </Route>

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Customer Protected Routes */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'STAFF', 'MANAGER', 'ADMIN']}>
                    <CustomerLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/customer" element={<CustomerDashboard />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/customer/orders" element={<CustomerOrdersPage />} />
                <Route path="/customer/orders/:id" element={<OrderDetailPage />} />
                <Route path="/customer/orders/:id/invoice" element={<InvoiceViewPage />} />
                <Route path="/customer/reservations" element={<CustomerMyReservationsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/customer/payments" element={<CustomerPaymentsPage />} />
                <Route path="/payment/:orderId/success" element={<PaymentSuccessPage />} />
                <Route path="/payment/:orderId/failed" element={<PaymentFailedPage />} />
                <Route path="/customer/profile" element={<ProfilePage />} />
                <Route path="/customer/settings" element={<ProfilePage />} />
              </Route>

              {/* Operational Kitchen Route */}
              <Route
                path="/kitchen"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'STAFF']}>
                    <KitchenDisplayPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin / Manager / Staff Protected Routes */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'STAFF']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/operations" element={<OperationsDashboardPage />} />
                <Route path="/admin/tables" element={<AdminTablesPage />} />
                <Route path="/admin/reservations" element={<AdminReservationsPage />} />
                <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                <Route path="/admin/menu" element={<AdminMenuPage />} />
                <Route path="/admin/menu/new" element={<CreateMenuItemPage />} />
                <Route path="/admin/menu/:id/edit" element={<EditMenuItemPage />} />
                <Route path="/admin/orders" element={<AdminOrdersPage />} />
                <Route path="/admin/payments" element={<AdminPaymentsPage />} />
                <Route path="/admin/profile" element={<ProfilePage />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
              </Route>

              {/* System Routes */}
              <Route path="/403" element={<ForbiddenPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </TableProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
};

export default App;
