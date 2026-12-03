
import { lazy, Suspense } from "react";
import { useAuth } from "../context/useAuth";

import { Routes, Route, Navigate } from "react-router-dom";

// Layout
import AdminLayout from "../components/layout/AdminLayout";

// Authentication
import ProtectedRoute from "../components/auth/ProtectedRoute";

// Loading Page
import LoadingPage from "../pages/LoadingPage";

// Lazy Loaded Pages
const Dashboard = lazy(() => import("../pages/Dashboard"));
const Users = lazy(() => import("../pages/Users"));
const Products = lazy(() => import("../pages/Products"));
const AddProduct = lazy(() => import("../pages/AddProduct"));
const EditProduct = lazy(() => import("../pages/EditProduct"));
const Orders = lazy(() => import("../pages/Orders"));
const OrderDetails = lazy(() => import("../pages/OrderDetails"));
const Carts = lazy(() => import("../pages/Carts"));
const Analytics = lazy(() => import("../pages/Analytics"));
const Settings = lazy(() => import("../pages/Settings"));
const Login = lazy(() => import("../pages/Login"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Wishlists = lazy(() => import("../pages/Wishlists"));

// Handle login page
function LoginRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Login />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Suspense fallback={<LoadingPage />}>
      <Routes>

        {/* Home */}
        <Route
          path="/"
          element={
            <Navigate
              to={isAuthenticated ? "/dashboard" : "/login"}
              replace
            />
          }
        />

        {/* Public route */}
        <Route path="/login" element={<LoginRoute />} />

        {/* Protected admin routes */}
        <Route element={<ProtectedRoute />}>

          <Route path="/loading" element={<LoadingPage />} />

          {/* Admin layout */}
          <Route element={<AdminLayout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            {/* Store management */}

            <Route
              path="/dashboard/users"
              element={<Users />}
            />

            <Route
              path="/dashboard/products"
              element={<Products />}
            />

            <Route
              path="/dashboard/products/new"
              element={<AddProduct />}
            />

            <Route
              path="/dashboard/products/:productId/edit"
              element={<EditProduct />}
            />

            <Route
              path="/dashboard/orders"
              element={<Orders />}
            />

            <Route
              path="/dashboard/orders/:orderId"
              element={<OrderDetails />}
            />

            <Route
              path="/dashboard/carts"
              element={<Carts />}
            />

            <Route
              path="/dashboard/wishlists"
              element={<Wishlists />}
            />

            {/* Insights and preferences */}

            <Route
              path="/dashboard/analytics"
              element={<Analytics />}
            />

            <Route
              path="/dashboard/settings"
              element={<Settings />}
            />

          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
