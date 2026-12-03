import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { CatalogProvider } from './context/CatalogContext'
import { OrdersProvider } from './context/OrdersContext'
import { ToastProvider } from './context/ToastContext'
import { SiteLayout } from './components/layout/SiteLayout'
import { RequireAuth } from './components/auth/RequireAuth'
import { HomePage } from './pages/HomePage'
import { MenuPage } from './pages/MenuPage'
import { ProductPage } from './pages/ProductPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { OrderConfirmationPage } from './pages/OrderConfirmationPage'
import { TrackOrderPage } from './pages/TrackOrderPage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { AccountPage } from './pages/AccountPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AdminLayout } from './components/admin/AdminLayout'
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { AdminMenuPage } from './pages/admin/AdminMenuPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CatalogProvider>
          <OrdersProvider>
            <CartProvider>
              <Routes>
                <Route element={<SiteLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="menu" element={<MenuPage />} />
                  <Route path="menu/:slug" element={<ProductPage />} />
                  <Route path="cart" element={<CartPage />} />
                  <Route path="checkout" element={<CheckoutPage />} />
                  <Route path="order/:reference" element={<OrderConfirmationPage />} />
                  <Route path="track" element={<TrackOrderPage />} />
                  <Route element={<RequireAuth />}>
                    <Route path="account" element={<AccountPage />} />
                  </Route>
                </Route>

                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />

                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="menu" element={<AdminMenuPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </CartProvider>
          </OrdersProvider>
        </CatalogProvider>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
