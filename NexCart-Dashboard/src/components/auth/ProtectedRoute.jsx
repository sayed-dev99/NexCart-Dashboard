
import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { getCurrentUser } from "../../api/auth";
import { clearAuthSession } from "../../api/axios";

function ProtectedRoute() {
  const location = useLocation();

  const [status, setStatus] = useState("loading");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function validateSession() {
      setStatus("loading");

      const token = sessionStorage.getItem("nexcart-token");

      if (!token) {
        clearAuthSession();
        setStatus("unauthorized");
        return;
      }

      try {
        // Verify user identity with the backend
        const response = await getCurrentUser();

        const user =
          response?.data?.user ??
          response?.user ??
          response?.data ??
          response;

        if (!active) return;

        // Verify administrator permissions
        if (user?.role?.toLowerCase() !== "admin") {
          clearAuthSession();
          setStatus("unauthorized");
          return;
        }

        // Update authenticated user information
        const authenticatedUser = {
          id: user._id ?? user.id,
          username: user.username ?? user.name ?? "",
          email: user.email ?? "",
          role: user.role,
        };

        sessionStorage.setItem(
          "nexcart-auth-user",
          JSON.stringify(authenticatedUser)
        );

        sessionStorage.setItem(
          "adminName",
          authenticatedUser.username ||
            authenticatedUser.email ||
            "Admin"
        );

        setStatus("authorized");

      } catch (error) {
        if (!active) return;

        console.error("Session validation failed:", error);

        const statusCode = error.response?.status;

        if (statusCode === 401 || statusCode === 403) {
          clearAuthSession();
          setStatus("unauthorized");
        } else {
          setStatus("error");
        }
      }
    }

    validateSession();

    return () => {
      active = false;
    };
  }, [retryKey]);

  // Loading screen
  if (status === "loading") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-(--nc-page-bg) text-(--nc-text-primary)">

        <div className="h-12 w-12 animate-spin rounded-full border-4 border-(--nc-border-strong) border-t-(--nc-primary)" />

        <h2 className="mt-5 text-lg font-semibold">
          Verifying your session...
        </h2>

        <p className="mt-2 text-sm text-(--nc-text-secondary)">
          Checking administrator access.
        </p>

      </div>
    );
  }

  // Connection error
  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-(--nc-page-bg) p-6 text-(--nc-text-primary)">

        <i className="fa-solid fa-triangle-exclamation mb-4 text-4xl text-(--nc-error)" />

        <h2 className="text-xl font-bold">
          Unable to verify your session
        </h2>

        <p className="mt-3 text-center text-sm text-(--nc-text-secondary)">
          Please check your connection and try again.
        </p>

        <button
          type="button"
          onClick={() => setRetryKey((previous) => previous + 1)}
          className="mt-5 rounded-xl bg-(--nc-primary) px-6 py-3 font-semibold text-(--nc-button-text)"
        >
          Try Again
        </button>

      </div>
    );
  }

  // Redirect unauthorized users
  if (status !== "authorized") {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Allow authorized administrators
  return <Outlet />;
}

export default ProtectedRoute;
