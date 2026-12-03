
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { logout } from "../../../api/auth";
import { setAuthToken } from "../../../api/axios";

function SidebarFooter() {
  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Get current administrator information
  let adminUser;

  try {
    adminUser = JSON.parse(
      sessionStorage.getItem("nexcart-auth-user") || "null"
    );
  } catch {
    adminUser = null;
  }

  const adminName =
    adminUser?.username ||
    adminUser?.name ||
    sessionStorage.getItem("adminName") ||
    "Admin";

  const adminEmail = adminUser?.email || "";

  // Logout
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();

      toast.success("Logged out successfully.");

    } catch (error) {
      console.error("Logout API error:", error);

      toast.warning(
        "Signed out locally. Server logout could not be confirmed."
      );

    } finally {
      setAuthToken(null);

      sessionStorage.removeItem("nexcart-token");
      sessionStorage.removeItem("nexcart-auth-user");
      sessionStorage.removeItem("adminName");

      setIsLoggingOut(false);

      navigate("/login", { replace: true });
    }
  };

  return (
    <footer className="shrink-0 px-3 pb-4 pt-3">

      {/* Dashboard Status Card */}

      <div className="rounded-xl border border-(--nc-border-color) bg-(--nc-surface) p-3">

        <div className="flex items-center justify-between gap-2">

          <div className="flex items-center gap-2">

            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />

            <span className="text-xs font-medium text-(--nc-text-primary)">
              Dashboard services
            </span>

          </div>

          <span className="text-[10px] font-bold text-emerald-500">
            Ready
          </span>

        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-(--nc-text-secondary)">
          Your store management, all in one place.
        </p>

      </div>

      {/* Administrator Profile */}

      <div className="mt-3 overflow-hidden rounded-xl border border-(--nc-border-strong) bg-(--nc-surface)">

        <div className="flex items-center gap-3 p-3">

          {/* Avatar */}

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">

            <i className="fa-solid fa-user-tie text-lg" />

          </div>

          {/* Admin Information */}

          <div className="min-w-0 flex-1">

            <p className="truncate text-sm font-bold text-(--nc-text-primary)">
              {adminName}
            </p>

            <p className="mt-0.5 text-xs text-(--nc-text-secondary)">
              Administrator
            </p>

            {adminEmail && (
              <p
                title={adminEmail}
                className="mt-1 truncate text-[10px] text-(--nc-text-secondary)"
              >
                {adminEmail}
              </p>
            )}

          </div>

        </div>

        {/* Divider */}

        <div className="mx-3 border-t border-(--nc-border-strong)" />

        {/* Logout Button */}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-rose-500 transition-colors hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
        >

          <i
            className={
              isLoggingOut
                ? "fa-solid fa-spinner fa-spin"
                : "fa-solid fa-right-from-bracket"
            }
          />

          <span>
            {isLoggingOut ? "Logging out..." : "Logout"}
          </span>

        </button>

      </div>

      {/* Version */}

      <p className="mt-3 text-center text-[9px] font-medium uppercase tracking-wider text-(--nc-text-secondary) opacity-70">
        NexCart Admin · V1.0
      </p>

    </footer>
  );
}

export default SidebarFooter;
