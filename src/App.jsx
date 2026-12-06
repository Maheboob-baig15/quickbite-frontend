import AiConciergeWidget from "./components/common/AiConciergeWidget";
import VerifyOtpPage from "./pages/auth/VerifyOtpPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";

import RoleProtectedRoute from "./pages/auth/RoleProtectedRoute";
import { Routes, Route, useLocation } from "react-router-dom";

import LiveOrderToast from "./components/common/LiveOrderToast";

import Navbar from "./components/layout/Navbar";
import HomePage from "./pages/customer/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ProtectedRoute from "./pages/auth/ProtectedRoute";
import ProfilePage from "./pages/customer/ProfilePage";
import AddressPage from "./pages/customer/AddressPage";
import CheckoutPage from "./pages/customer/CheckoutPage";
import OrdersPage from "./pages/customer/OrdersPage";
import OrderSuccessPage from "./pages/customer/OrderSuccessPage";
import RestaurantPage from "./pages/customer/RestaurantPage";
import CartPage from "./pages/customer/CartPage";
import FavoritesPage from "./pages/customer/FavoritesPage";
import AdminPage from "./pages/admin/AdminPage";
import DeliveryPartnerPage from "./pages/delivery/DeliveryPartnerPage";


function App() {
  const location = useLocation();
  const authPages = ["/login", "/register", "/verify-otp","/forgot-password"];
  const showNavbar = !authPages.includes(location.pathname);

  return (
    <>
      {showNavbar && <Navbar />}
      <LiveOrderToast />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/restaurants/:id" element={<RestaurantPage />} />
        <Route path="/cart" element={<CartPage />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/addresses"
          element={
            <ProtectedRoute>
              <AddressPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-success"
          element={
            <ProtectedRoute>
              <OrderSuccessPage />
            </ProtectedRoute>
          }
        />

            <Route
            path="/partner"
            element={
              <RoleProtectedRoute allowedRoles={["RESTAURANT_OWNER", "ADMIN"]}>
                <AdminPage mode="partner" />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <RoleProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminPage mode="admin" />
              </RoleProtectedRoute>
            }
          /> 

          <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          }
          />

          <Route
            path="/delivery"
            element={
              <RoleProtectedRoute allowedRoles={["RESTAURANT_OWNER", "ADMIN"]}>
                <DeliveryPartnerPage />
              </RoleProtectedRoute>
            }
          />

    </Routes>
    <AiConciergeWidget />
    </>
  );
}

export default App;