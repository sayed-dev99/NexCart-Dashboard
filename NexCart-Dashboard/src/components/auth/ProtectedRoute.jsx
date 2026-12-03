
import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

function ProtectedRoute() {
  const location = useLocation();
  const { validateSession, isAuthenticated } = useAuth();

  const [status, setStatus] = useState("loading");
  const [retryKey, setRetryKey] = useState(0);


  

  useEffect(() => {
    let active = true;

    async function checkSession() {
      setStatus("loading");

      try {
        const user = await validateSession();

        if (!active) return;

        setStatus(user ? "authorized" : "unauthorized");

      } catch (error) {
        if (!active) return;

        console.error("Session validation failed:", error);
        setStatus("error");
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, [retryKey, validateSession]);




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
  if (status !== "authorized" || !isAuthenticated) {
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
