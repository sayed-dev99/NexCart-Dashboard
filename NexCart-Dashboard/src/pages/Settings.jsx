import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/useAuth";
import { getUserById, updateUser } from "../api/users";
import { verifyAdmin, sendPasswordResetOtp, verifyPasswordResetOtp } from "../api/auth";
import packageInfo from "../../package.json";
import { useTheme } from "../context/useTheme";

const inputClass = "mt-2 w-full rounded-xl border border-[#94A3B8] bg-(--nc-input-bg) px-4 py-3 text-sm text-(--nc-text-primary) outline-none focus:border-(--nc-primary) disabled:opacity-60";
const buttonClass = "inline-flex items-center justify-center gap-2 rounded-lg border border-[#94A3B8] bg-(--nc-surface) px-4 py-2.5 text-sm font-semibold text-(--nc-text-primary) transition hover:bg-(--nc-hover-bg) disabled:cursor-not-allowed disabled:opacity-60";
const primaryClass = "inline-flex items-center justify-center gap-2 rounded-lg bg-(--nc-primary) px-4 py-2.5 text-sm font-bold text-(--nc-button-text) transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60";

function errorMessage(error, fallback) {
  const message = error?.response?.data?.message || error?.response?.data?.error || error?.message;
  return typeof message === "string" ? message : fallback;
}

function SettingsSection({ icon, title, description, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm">
      <div className="flex items-center gap-3 border-b border-(--nc-border-color) p-5 sm:p-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#BAE6F5] text-[#036B85]">
          <i className={`fa-solid ${icon} text-lg`} aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-bold text-(--nc-text-primary)">{title}</h2>
          <p className="mt-1 text-xs text-(--nc-text-secondary)">{description}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function ProfileSettings({ user, validateSession }) {
  const id = user?.id;
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState({ username: "", phone: "" });
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function load() {
      try {
        const response = await getUserById(id);
        const data = response?.user ?? response?.data?.user ?? response?.data ?? response;
        if (!data || typeof data !== "object" || !(data._id || data.id || data.username)) {
          throw new Error("Unexpected profile response.");
        }
        if (!active) return;
        const next = { username: data.username ?? data.name ?? "", phone: data.phone ?? "" };
        setProfile(next);
        setDraft(next);
      } catch (err) {
        if (active) setError(errorMessage(err, "Unable to load profile."));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [id, revision]);

  function reload() {
    setError("");
    setLoading(true);
    setRevision((value) => value + 1);
  }

  const dirty = Boolean(profile) && (draft.username.trim() !== profile.username || draft.phone.trim() !== profile.phone);

  async function save(event) {
    event.preventDefault();
    if (!id || !profile || saving || loading || !dirty) return;
    const changes = {};
    if (draft.username.trim() !== profile.username) changes.username = draft.username.trim();
    if (draft.phone.trim() !== profile.phone) changes.phone = draft.phone.trim();
    if (!draft.username.trim()) {
      setError("Username is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateUser(id, changes);
      toast.success("Profile updated successfully.");
      try {
        await validateSession();
      } catch {
        toast.warning("Profile saved, but the session could not be refreshed. Sign in again if needed.");
      }
      reload();
    } catch (err) {
      const message = errorMessage(err, "Unable to update profile.");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SettingsSection icon="fa-user-shield" title="Administrator Profile" description="Manage your account information stored on the server.">
      <form onSubmit={save} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#BAE6F5] text-[#036B85]">
              <i className="fa-solid fa-user-tie text-2xl" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold text-(--nc-text-primary)">{user?.username || "Administrator"}</p>
              <p className="text-xs text-(--nc-text-secondary)">{user?.role || "Unknown role"}</p>
            </div>
          </div>
          <button type="button" onClick={reload} disabled={!id || loading || saving} className={buttonClass}>
            <i className={`fa-solid fa-rotate-right ${loading ? "fa-spin" : ""}`} aria-hidden="true" />
            {loading ? "Loading..." : "Reload Profile"}
          </button>
        </div>
        {!id && <p role="alert" className="text-sm text-red-500">Account ID unavailable. Sign in again.</p>}
        {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-(--nc-text-primary)">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-(--nc-text-primary)">Username
            <input className={inputClass} value={draft.username} onChange={(e) => setDraft((old) => ({ ...old, username: e.target.value }))} disabled={!profile || loading || saving} autoComplete="username" required />
          </label>
          <label className="text-sm font-semibold text-(--nc-text-primary)">Phone number
            <input className={inputClass} type="tel" value={draft.phone} onChange={(e) => setDraft((old) => ({ ...old, phone: e.target.value }))} disabled={!profile || loading || saving} autoComplete="tel" />
          </label>
          <label className="text-sm font-semibold text-(--nc-text-primary)">Email address
            <input className={inputClass} value={user?.email || ""} readOnly aria-readonly="true" />
          </label>
          <label className="text-sm font-semibold text-(--nc-text-primary)">Account role
            <input className={inputClass} value={user?.role || ""} readOnly aria-readonly="true" />
          </label>
        </div>
        <p className="text-xs text-(--nc-text-secondary)">Email and role are read-only here. Only username and phone are submitted.</p>
        <div className="flex flex-wrap justify-end gap-2 border-t border-(--nc-border-color) pt-4">
          <button type="button" className={buttonClass} disabled={!dirty || loading || saving} onClick={() => { setDraft(profile); setError(""); }}>Cancel Changes</button>
          <button type="submit" className={primaryClass} disabled={!dirty || loading || saving}>
            <i className={`fa-solid ${saving ? "fa-spinner fa-spin" : "fa-floppy-disk"}`} aria-hidden="true" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </SettingsSection>
  );
}

function SecuritySettings({ user, logout, isLoggingOut }) {
  const navigate = useNavigate();
  const [step, setStep] = useState("idle");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function sendCode() {
    if (busy || !user?.email) return;
    setBusy(true);
    setError("");
    try {
      await sendPasswordResetOtp({ email: user.email.trim().toLowerCase() });
      setStep("verify");
      toast.success("Verification code sent.");
    } catch (err) {
      setError(errorMessage(err, "Unable to send the verification code."));
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(event) {
    event.preventDefault();
    if (busy || !user?.email) return;
    if (!/^\d{6}$/.test(otp.trim()) || password.length < 8 || password !== confirmation) {
      setError("Enter a six-digit code and matching passwords of at least eight characters.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await verifyPasswordResetOtp({ email: user.email.trim().toLowerCase(), otp: otp.trim(), newPassword: password });
      setOtp("");
      setPassword("");
      setConfirmation("");
      setStep("done");
      toast.success("Password reset successfully. Sign in again with your new password.");
    } catch (err) {
      setError(errorMessage(err, "Unable to reset password."));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await logout();
    } catch {
      toast.warning("Local session ended, but server logout could not be confirmed.");
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <SettingsSection icon="fa-lock" title="Security & Session" description="Reset your password using email verification or end your current session.">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-(--nc-text-primary)">Password reset</h3>
            <p className="mt-1 text-xs text-(--nc-text-secondary)">A verification code will be sent to {user?.email || "your account email"}.</p>
          </div>
          {step === "idle" && <button type="button" className={buttonClass} onClick={sendCode} disabled={busy || !user?.email || isLoggingOut}>{busy ? "Sending..." : "Send Reset Code"}</button>}
        </div>
        {step === "verify" && (
          <form onSubmit={resetPassword} className="space-y-4 rounded-xl border border-(--nc-border-color) p-4">
            <label className="block text-sm font-semibold text-(--nc-text-primary)">Verification code
              <input className={inputClass} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" required disabled={busy} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-(--nc-text-primary)">New password
                <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} autoComplete="new-password" required disabled={busy} />
              </label>
              <label className="text-sm font-semibold text-(--nc-text-primary)">Confirm password
                <input className={inputClass} type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} minLength={8} autoComplete="new-password" required disabled={busy} />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={primaryClass} disabled={busy}>{busy ? "Processing..." : "Reset Password"}</button>
              <button type="button" className={buttonClass} onClick={() => { setStep("idle"); setOtp(""); setPassword(""); setConfirmation(""); setError(""); }} disabled={busy}>Cancel</button>
            </div>
          </form>
        )}
        {step === "done" && <p role="status" className="rounded-lg bg-emerald-500/10 p-3 text-sm text-(--nc-text-primary)">Password reset completed. Sign out and sign in using your new password.</p>}
        {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-(--nc-text-primary)">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--nc-border-color) pt-5">
          <div>
            <h3 className="text-sm font-bold text-(--nc-text-primary)">Current session</h3>
            <p className="mt-1 text-xs text-(--nc-text-secondary)">Sign out of this dashboard.</p>
          </div>
          <button type="button" onClick={signOut} disabled={busy || isLoggingOut} className="inline-flex items-center gap-2 rounded-lg border border-red-500/50 px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-500/10 disabled:opacity-60">
            <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />{isLoggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </div>
    </SettingsSection>
  );
}

function ConnectionSettings() {
  const [status, setStatus] = useState(null);
  const [checking, setChecking] = useState(false);
  async function check() {
    if (checking) return;
    setChecking(true);
    setStatus(null);
    try {
      await verifyAdmin();
      setStatus({ ok: true, message: "The server confirmed administrator access.", time: new Date().toLocaleString() });
      toast.success("Administrator access verified.");
    } catch (err) {
      setStatus({ ok: false, message: errorMessage(err, "Administrator access check failed."), time: new Date().toLocaleString() });
    } finally {
      setChecking(false);
    }
  }
  return (
    <SettingsSection icon="fa-server" title="API Connection" description="Test authenticated access to the backend on demand.">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="status">
          <p className={`text-sm font-bold ${status ? (status.ok ? "text-(--nc-success)" : "text-red-500") : "text-(--nc-text-primary)"}`}>
            {checking ? "Checking..." : status ? (status.ok ? "Admin access verified" : "Access check failed") : "Not tested"}
          </p>
          {status && <p className="mt-1 break-words text-xs text-(--nc-text-secondary)">{status.message} · {status.time}</p>}
        </div>
        <button type="button" onClick={check} disabled={checking} className={buttonClass}>
          <i className={`fa-solid ${checking ? "fa-spinner fa-spin" : "fa-plug"}`} aria-hidden="true" />
          {checking ? "Checking..." : "Test Connection"}
        </button>
      </div>
    </SettingsSection>
  );
}

function Settings() {
  const { theme, setTheme } = useTheme();
  const { user, validateSession, logout, isLoggingOut } = useAuth();

  return (
    <div className="mx-auto max-w-6xl space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <header>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#036B85]">
          <span className="h-2 w-2 rounded-full bg-[#036B85]" />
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
              onClick={() => setTheme("light")}
              aria-pressed={theme === "light"}
              className={`group rounded-xl border p-4 text-left transition-all duration-200 ${
                theme === "light"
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
              onClick={() => setTheme("dark")}
              aria-pressed={theme === "dark"}
              className={`group rounded-xl border p-4 text-left transition-all duration-200 ${
                theme === "dark"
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

          <button type="button" onClick={() => setTheme("system")} aria-pressed={theme === "system"} className={`mt-4 flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left ${theme === "system" ? "border-(--nc-primary) bg-(--nc-primary)/5" : "border-(--nc-border-color) hover:border-(--nc-primary)"}`}>
            <div className="flex items-center gap-3">
              <i className="fa-solid fa-desktop text-lg text-(--nc-text-primary)" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-(--nc-text-primary)">System default</p>
                <p className="mt-1 text-xs text-(--nc-text-secondary)">Follow your device's appearance automatically.</p>
              </div>
            </div>
            {theme === "system" && <i className="fa-solid fa-circle-check text-lg text-(--nc-primary)" aria-hidden="true" />}
          </button>

          <div className="mt-5 flex items-center gap-2 rounded-xl bg-(--nc-primary)/5 p-3">
            <i className="fa-solid fa-circle-info text-(--nc-primary)" />
            <p className="text-xs text-(--nc-text-secondary)">
              Your theme preference is saved automatically and will remain
              active when you revisit the dashboard.
            </p>
          </div>
        </div>
      </section>

      <ProfileSettings key={user?.id || "unknown"} user={user} validateSession={validateSession} />
      <SecuritySettings key={user?.id || "unknown-security"} user={user} logout={logout} isLoggingOut={isLoggingOut} />
      <ConnectionSettings />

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
              {packageInfo.version}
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
