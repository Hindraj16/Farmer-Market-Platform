import React from "react";
import { Navigate, Routes, Route, Outlet } from "react-router-dom";
import { ProductProvider } from "./context/ProductContext";
import { isAuthenticated, getUserRole, getRole } from "./utils/auth";
import "./App.css";

// ==========================
// Layout & Header / Footer
// ==========================
import Header from "./pages/components/Header";
import Footer from "./pages/components/Footer";
import DashboardLayout from "./pages/DashboardLayout"; // Updated full-width layout

// ==========================
// Public Pages
// ==========================
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductList from "./pages/ProductList";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Address from "./pages/Address";
import Order from "./pages/Order";
import SystemUnifiedProfile from "./pages/Profiles";
import FarmerExportHub from "./FarmerExportHub";

// ==========================
// Seller (Farmer) Pages
// ==========================
import FarmerDashboard from "./seller/FarmerDashboard";
import FarmerSellProduct from "./seller/FarmerSellProduct";
import AddProductList from "./seller/AddProductList";
import MyProducts from "./seller/MyProducts";
import OrdersReceived from "./seller/OrdersReceived";
import Payment from "./seller/Payment";
import Notifications from "./seller/Notifications";
import Customers from "./seller/Customers";

// ==========================
// Seller Settings Components & Layout
// ==========================
import SettingsLayout from "./seller/settings/SettingsLayout";
import AccountSettings from "./seller/settings/AccountSettings";
import BankDetails from "./seller/settings/BankDetails";
import NotificationSettings from "./seller/settings/NotificationSettings";
import PasswordSecurity from "./seller/settings/PasswordSecurity";
import PaymentSettings from "./seller/settings/PaymentSettings";


// ==========================
// Dashboards
// ==========================
import UserDashboard from "./dashboards/UserDashboard";
import AdminDashboard from "./admin/AdminDashboard";

// ==========================
// Public Layout Wrapper (Header + Footer)
// ==========================
const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col justify-between w-full">
      <Header />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

// ==========================
// Protected Route Component
// ==========================
const ProtectedRoute = ({ allowedRoles, children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const rawRole = getUserRole() || getRole() || "public";
  const userRole = rawRole.toString().toLowerCase();

  if (allowedRoles) {
    const normalizedAllowedRoles = allowedRoles.map((r) => r.toLowerCase());
    if (!normalizedAllowedRoles.includes(userRole)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

function App() {
  return (
    <ProductProvider>
      <Routes>
        {/* ============================= */}
        {/* PUBLIC ROUTES (With Header/Footer) */}
        {/* ============================= */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/productlist" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/exporthub" element={<FarmerExportHub />} />

          {/* Sync direct legacy redirects */}
          <Route path="/add-product" element={<Navigate to="/farmer-dashboard/add-product" replace />} />
          <Route path="/my-products" element={<Navigate to="/farmer-dashboard/my-products" replace />} />
          <Route path="/profile" element={<Navigate to="/farmer-dashboard/profiles" replace />} />
          <Route path="/order-receiver" element={<Navigate to="/farmer-dashboard/order-receiver" replace />} />

          {/* NORMAL USER (CUSTOMER) ROUTES */}
          <Route
            path="/cart"
            element={
              <ProtectedRoute allowedRoles={["USER", "CUSTOMER", "SELLER", "FARMER", "VENDOR"]}>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/address"
            element={
              <ProtectedRoute allowedRoles={["USER", "CUSTOMER"]}>
                <Address />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order"
            element={
              <ProtectedRoute allowedRoles={["USER", "CUSTOMER"]}>
                <Order />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-dashboard"
            element={
              <ProtectedRoute allowedRoles={["USER", "CUSTOMER"]}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* ============================= */}
        {/* SELLER / FARMER DASHBOARD (Full Width, No Outer Header/Footer) */}
        {/* ============================= */}
        <Route
          path="/farmer-dashboard"
          element={
            <ProtectedRoute allowedRoles={["FARMER", "SELLER"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<FarmerDashboard />} />
          <Route path="dashboard" element={<FarmerDashboard />} />
          <Route path="profiles" element={<SystemUnifiedProfile />} />
          <Route path="products" element={<FarmerSellProduct />} />
          <Route path="add-product" element={<AddProductList />} />
          <Route path="my-products" element={<MyProducts />} />

          {/* Fixed order routes */}
          <Route path="order" element={<Order />} />
          <Route path="order-receiver" element={<OrdersReceived />} />
          {/* <Route path="delivery-orders" element={<DeliveryOrders />} /> */}

          <Route path="customers" element={<Customers />} />
          <Route path="cart" element={<Cart />} />
          <Route path="payments font-bold" element={<Payment />} />
          <Route path="payments" element={<Payment />} />
          <Route path="notifications" element={<Notifications />} />

          {/* Nested Settings sub-layout */}
          <Route path="settings" element={<SettingsLayout />}>
            <Route index element={<AccountSettings />} />
            <Route path="profile" element={<SystemUnifiedProfile />} />
            <Route path="account" element={<AccountSettings />} />
            <Route path="bank" element={<BankDetails />} />
            <Route path="notifications" element={<NotificationSettings />} />
            <Route path="password" element={<PasswordSecurity />} />
            <Route path="payment" element={<PaymentSettings />} />
          </Route>
        </Route>

        {/* ============================= */}
        {/* ADMIN DASHBOARD */}
        {/* ============================= */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* ============================= */}
        {/* FALLBACK ROUTE */}
        {/* ============================= */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ProductProvider>
  );
}

export default App;