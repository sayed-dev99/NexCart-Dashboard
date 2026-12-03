import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import logoImage from "../assets/logo.png";
import { loginUser } from "../api/auth";
import { setAuthToken } from "../api/axios";
import ForgotPassword from "../components/auth/ForgotPassword";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: localStorage.getItem("nexcart-remembered-email") || "",
    password: "",
  });

  const [rememberMe, setRememberMe] = useState(
    Boolean(localStorage.getItem("nexcart-remembered-email")),
  );

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Handle input changes.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // Handle real API authentication.
  const onSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    setLoading(true);

    try {
      // Authenticate against the backend.
      const response = await loginUser({
        email,
        password,
      });

      const token = response?.token;
      const user = response?.user;

      if (!token || !user) {
        throw new Error("The server returned an incomplete login response.");
      }

      // Only administrators can access the dashboard.
      if (user.role?.toLowerCase() !== "admin") {
        throw new Error(
          "Access denied. This account does not have administrator permissions.",
        );
      }

      // Store the real JWT.
      setAuthToken(token);

      // Remember email only when requested.
      if (rememberMe) {
        localStorage.setItem("nexcart-remembered-email", email);
      } else {
        localStorage.removeItem("nexcart-remembered-email");
      }

      // Store authenticated user for the current session.
      const loggedInUser = {
        id: user._id ?? user.id,
        username: user.username ?? user.name ?? "",
        email: user.email ?? email,
        role: user.role,
      };

      sessionStorage.setItem("nexcart-auth-user", JSON.stringify(loggedInUser));

      // Compatibility with components using adminName.
      sessionStorage.setItem(
        "adminName",
        loggedInUser.username || loggedInUser.email,
      );

      toast.success(`Welcome back, ${loggedInUser.username || "Admin"}!`);

      // Redirect to the originally requested page or dashboard.
      const redirectTo = location.state?.from?.pathname || "/dashboard";

      navigate(redirectTo, { replace: true });
    } catch (err) {
      console.error("Login failed:", err);

      // Clear authentication state after a failed login.
      setAuthToken(null);
      sessionStorage.removeItem("nexcart-auth-user");
      sessionStorage.removeItem("adminName");

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to sign in. Please try again.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };



    return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-5 transition-colors duration-300"
      style={{ background: "var(--nc-page-bg)" }}
    >
      <div className="w-full max-w-6xl bg-(--nc-surface) text-(--nc-text-primary) rounded-3xl shadow-2xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden transition-colors duration-300">

{/* Left Side */}
<div
  className="hidden lg:flex flex-col justify-center px-12 py-10 text-white"
  style={{
    background:
"linear-gradient(135deg, #0092B8 0%, #00B8DB 55%, #55D5EB 100%)",
  }}
>
  <div className="flex items-center gap-3 mb-8">
    <img
      src={logoImage}
      alt="NexCart Logo"
      className="w-10 h-10 object-contain"
    />
    <h2 className="text-2xl font-bold">NexCart</h2>
  </div>

  <h1 className="text-[52px] font-bold leading-tight">
    Manage Your Store Like a Pro
  </h1>

  <p className="mt-5 text-[18px] text-white/90 leading-9">
    Manage your e-commerce business with ease. Track sales, organize
    inventory, and control your store from one powerful dashboard.
  </p>

  <div className="mt-10 space-y-4">
    {[
      "Smart Analytics",
      "Inventory Management",
      "Customer Insights",
      "Secure Administration",
    ].map((feature) => (
      <div
        key={feature}
        className="flex items-center gap-3 bg-white text-[#0F172B] rounded-xl py-4 px-5 shadow-sm"
      >
        <span className="text-[#2563EB] font-bold">✔</span>
        <span>{feature}</span>
      </div>
    ))}
  </div>
</div>

        {/* Right Side */}
        <div className="flex items-center justify-center px-12 py-10">
          <div className="w-full max-w-md">
            <div className="flex items-center justify-center gap-3 mb-6">
              <img
                src={logoImage}
                alt="NexCart Logo"
                className="w-12 h-12 object-contain"
              />
              <span className="text-2xl font-bold text-(--nc-text-primary)">
                Nex<span className="text-(--nc-primary)">Cart</span>
              </span>
            </div>

            <h2 className="text-(--nc-text-primary) text-4xl font-bold text-center transition-colors">
              Welcome Back!
            </h2>

            <p className="text-(--nc-text-secondary) mt-2 mb-7 text-center text-sm transition-colors">
              Sign in to continue to your NexCart dashboard.
            </p>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="text-(--nc-text-secondary) text-sm"
                >
                  Email Address
                </label>

                <div className="mt-2 flex items-center bg-(--nc-input-bg) border border-[#285776] rounded-xl px-4 transition-colors focus-within:border-(--nc-primary)">
                  <Mail
                    className="shrink-0 text-(--nc-primary)"
                    size={18}
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full min-w-0 bg-transparent py-4 px-3 text-(--nc-input-text) placeholder:text-(--nc-input-placeholder) outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <label
                    htmlFor="login-password"
                    className="text-(--nc-text-secondary) text-sm"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-xs text-(--nc-primary-hover) hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="mt-2 flex items-center bg-(--nc-input-bg) border border-[#285776] rounded-xl px-4 transition-colors focus-within:border-(--nc-primary)">
                  <Lock
                    className="shrink-0 text-(--nc-primary)"
                    size={18}
                  />

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full min-w-0 bg-transparent py-4 px-3 text-(--nc-input-text) placeholder:text-(--nc-input-placeholder) outline-none"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="shrink-0 rounded-lg p-2 text-(--nc-text-secondary) hover:text-(--nc-primary) hover:bg-(--nc-hover-bg) transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-(--nc-text-secondary)">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="rounded accent-(--nc-primary)"
                />
                <label htmlFor="remember">Remember me</label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-(--nc-primary) text-(--nc-button-text) font-semibold hover:bg-(--nc-primary-light) transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? "Signing In..." : <>Sign In &rarr;</>}
              </button>
            </form>

            {error && (
              <p
                role="alert"
                className="text-(--nc-error) mt-3 text-center text-sm font-medium"
              >
                {error}
              </p>
            )}

            <div className="flex items-center my-6">
              <div className="flex-1 h-px bg-(--nc-border-strong)" />
              <span className="px-4 text-(--nc-text-secondary) text-sm">
                OR
              </span>
              <div className="flex-1 h-px bg-(--nc-border-strong)" />
            </div>

            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "https://e-commerce-api-3wara.vercel.app/auth/google";
              }}
                className="w-full py-4 rounded-xl border border-[#166ba3] bg-(--nc-input-bg) text-(--nc-text-primary) hover:bg-(--nc-hover-bg) transition-colors flex items-center justify-center gap-2 font-semibold"            >
              <FcGoogle size={24} />
              <span>Continue with Google</span>
            </button>

            <p className="text-center text-(--nc-text-secondary) text-xs mt-6">
              Secure Admin Access
            </p>
          </div>
        </div>
      </div>

              {showForgotPassword && (
          <ForgotPassword
            initialEmail={form.email}
            onClose={() => setShowForgotPassword(false)}
          />
        )}

    </div>
  );
}

export default Login;