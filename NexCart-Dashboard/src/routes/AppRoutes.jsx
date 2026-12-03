import { useAuth } from "../context/AuthContext";

import { Routes, Route, Navigate } from "react-router-dom";

// Layout
import AdminLayout from "../components/layout/AdminLayout";

// Authentication
import ProtectedRoute from "../components/auth/ProtectedRoute";

// Pages
import Dashboard from "../pages/Dashboard";
import Users from "../pages/Users";
import Products from "../pages/Products";
import AddProduct from "../pages/AddProduct";
import EditProduct from "../pages/EditProduct";
import Orders from "../pages/Orders";
import OrderDetails from "../pages/OrderDetails";
import Carts from "../pages/Carts";
import Analytics from "../pages/Analytics";
import Settings from "../pages/Settings";
import Login from "../pages/Login";
import NotFound from "../pages/NotFound";
import LoadingPage from "../pages/LoadingPage";
import Wishlists from "../pages/Wishlists";



// Handle login page.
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
          <Route path="/dashboard" element={<Dashboard />} />





          {/* Store management */}

          <Route path="/dashboard/users" element={<Users />} />

          <Route path="/dashboard/products" element={<Products />} />

          <Route
            path="/dashboard/products/new"
            element={<AddProduct />}
          />

          <Route
            path="/dashboard/products/:productId/edit"
            element={<EditProduct />}
          />

          <Route path="/dashboard/orders" element={<Orders />} />

          <Route
            path="/dashboard/orders/:orderId"
            element={<OrderDetails />}
          />

          <Route path="/dashboard/carts" element={<Carts />} />

          <Route path="/dashboard/wishlists" element={<Wishlists />} />

          {/* Insights and preferences */}

          <Route path="/dashboard/analytics" element={<Analytics />} />

          <Route path="/dashboard/settings" element={<Settings />} />


        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
