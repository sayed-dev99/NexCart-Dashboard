import { useMemo } from "react";
import { useTheme } from "../context/useTheme";

function Settings() {
  const { theme, isDark, toggleTheme } = useTheme();

  // Read the authenticated admin information.
  const admin = useMemo(() => {
    try {
      const storedUser = sessionStorage.getItem("nexcart-auth-user");
      return storedUser ? JSON.parse(storedUser) : {};
    } catch {
      return {};
    }
  }, []);

  const adminName =
    admin?.username ||
    admin?.name ||
    sessionStorage.getItem("adminName") ||
    "Administrator";

  const adminEmail = admin?.email || "Not available";
  const adminRole = admin?.role || "admin";

  return (
    <div className="mx-auto max-w-6xl space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <header>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-(--nc-primary)">
          <span className="h-2 w-2 rounded-full bg-(--nc-primary)" />
          Preferences
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-(--nc-text-primary) sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-(--nc-text-secondary)">
          Manage your dashboard preferences and administrator information.
        </p>
      </header>

      {/* Appearance Settings */}
      <section className="overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm">
        <div className="flex items-center gap-3 border-b border-(--nc-border-color) p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
            <i className="fa-solid fa-palette text-lg" />
          </div>

          <div>
            <h2 className="font-bold text-(--nc-text-primary)">Appearance</h2>
            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              Customize how your dashboard looks.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-(--nc-text-primary)">
              Dashboard theme
            </h3>
            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              Choose the appearance that works best for you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Light Theme */}
            <button
              type="button"
              onClick={() => {
                if (isDark) toggleTheme();
              }}
              aria-pressed={theme === "light"}
              className={`group rounded-xl border p-4 text-left transition-all duration-200 ${
                !isDark
                  ? "border-(--nc-primary) bg-(--nc-primary)/5 ring-2 ring-(--nc-primary)/10"
                  : "border-(--nc-border-color) hover:border-(--nc-primary)/50"
              }`}
            >
              <div className="mb-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 p-2">
                <div className="flex gap-2">
                  <div className="h-20 w-1/4 rounded-md bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 rounded bg-white" />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-8 rounded bg-white" />
                      <div className="h-8 rounded bg-white" />
                    </div>
                    <div className="h-7 rounded bg-white" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-(--nc-text-primary)">
                    Light mode
                  </p>
                  <p className="mt-1 text-xs text-(--nc-text-secondary)">
                    Clean and bright appearance
                  </p>
                </div>

                {theme === "light" ? (
                  <i className="fa-solid fa-circle-check text-lg text-(--nc-primary)" />
                ) : (
                  <span className="h-5 w-5 rounded-full border-2 border-(--nc-border-color)" />
                )}
              </div>
            </button>

            {/* Dark Theme */}
            <button
              type="button"
              onClick={() => {
                if (!isDark) toggleTheme();
              }}
              aria-pressed={theme === "dark"}
              className={`group rounded-xl border p-4 text-left transition-all duration-200 ${
                isDark
                  ? "border-(--nc-primary) bg-(--nc-primary)/5 ring-2 ring-(--nc-primary)/10"
                  : "border-(--nc-border-color) hover:border-(--nc-primary)/50"
              }`}
            >
              <div className="mb-4 overflow-hidden rounded-lg border border-slate-700 bg-slate-950 p-2">
                <div className="flex gap-2">
                  <div className="h-20 w-1/4 rounded-md bg-slate-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 rounded bg-slate-800" />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-8 rounded bg-slate-800" />
                      <div className="h-8 rounded bg-slate-800" />
                    </div>
                    <div className="h-7 rounded bg-slate-800" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-(--nc-text-primary)">
                    Dark mode
                  </p>
                  <p className="mt-1 text-xs text-(--nc-text-secondary)">
                    Comfortable low-light appearance
                  </p>
                </div>

                {theme === "dark" ? (
                  <i className="fa-solid fa-circle-check text-lg text-(--nc-primary)" />
                ) : (
                  <span className="h-5 w-5 rounded-full border-2 border-(--nc-border-color)" />
                )}
              </div>
            </button>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl bg-(--nc-primary)/5 p-3">
            <i className="fa-solid fa-circle-info text-(--nc-primary)" />
            <p className="text-xs text-(--nc-text-secondary)">
              Your theme preference is saved automatically and will remain
              active when you revisit the dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Administrator Information */}
      <section className="overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm">
        <div className="flex items-center gap-3 border-b border-(--nc-border-color) p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
            <i className="fa-solid fa-user-shield text-lg" />
          </div>

          <div>
            <h2 className="font-bold text-(--nc-text-primary)">
              Administrator Profile
            </h2>
            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              Information about your current account.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-(--nc-primary)/10 text-(--nc-primary)">
              <i className="fa-solid fa-user-tie text-2xl" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-extrabold text-(--nc-text-primary)">
                {adminName}
              </h3>
              <p className="mt-1 truncate text-sm text-(--nc-text-secondary)">
                {adminEmail}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-(--nc-primary)/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-(--nc-primary)">
                <i className="fa-solid fa-shield-halved" />
                {adminRole}
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-(--nc-border-color) pt-5 sm:grid-cols-2">
            <div className="rounded-xl bg-(--nc-page-bg) p-4">
              <p className="text-xs font-semibold text-(--nc-text-secondary)">
                Account status
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-bold text-(--nc-success)">
                <i className="fa-solid fa-circle-check" />
                Authenticated
              </p>
            </div>

            <div className="rounded-xl bg-(--nc-page-bg) p-4">
              <p className="text-xs font-semibold text-(--nc-text-secondary)">
                Current appearance
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-bold text-(--nc-text-primary)">
                <i
                  className={`fa-solid ${isDark ? "fa-moon" : "fa-sun"} text-(--nc-primary)`}
                />
                {isDark ? "Dark mode" : "Light mode"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Application Information */}
      <section className="overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm">
        <div className="flex items-center gap-3 border-b border-(--nc-border-color) p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
            <i className="fa-solid fa-circle-info text-lg" />
          </div>

          <div>
            <h2 className="font-bold text-(--nc-text-primary)">
              Application Information
            </h2>
            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              Details about your NexCart dashboard.
            </p>
          </div>
        </div>

        <div className="divide-y divide-(--nc-border-color) px-5 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-sm text-(--nc-text-secondary)">
              Application
            </span>
            <span className="text-sm font-bold text-(--nc-text-primary)">
              NexCart Admin
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-sm text-(--nc-text-secondary)">Version</span>
            <span className="rounded-lg bg-(--nc-primary)/10 px-3 py-1 text-xs font-bold text-(--nc-primary)">
              1.0.0
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-sm text-(--nc-text-secondary)">Platform</span>
            <span className="text-sm font-bold text-(--nc-text-primary)">
              Web Dashboard
            </span>
          </div>
        </div>

        <div className="border-t border-(--nc-border-color) bg-(--nc-page-bg) px-5 py-4 text-center sm:px-6">
          <p className="text-xs text-(--nc-text-secondary)">
            Made for smarter commerce and simpler management.
          </p>
          <p className="mt-1 text-xs font-bold text-(--nc-primary)">NexCart</p>
        </div>
      </section>
    </div>
  );
}

export default Settings;
