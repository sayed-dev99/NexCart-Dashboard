import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import logoImage from "../assets/logo.png";
import { useAuth } from "../context/useAuth";
import ForgotPassword from "../components/auth/ForgotPassword";
import { useForm } from "react-hook-form";


function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const {
  register,
  handleSubmit,
  getValues,
  formState: { errors, isSubmitting: loading },
  } = useForm({
    defaultValues: {
      email: localStorage.getItem("nexcart-remembered-email") || "",
      password: "",
    },
    mode: "onTouched",
  });

  const [rememberMe, setRememberMe] = useState(
    Boolean(localStorage.getItem("nexcart-remembered-email")),
  );

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [showForgotPassword, setShowForgotPassword] = useState(false);




  

  // Handle authentication through React Hook Form
  const onSubmit = async (data) => {
    setError("");

    const email = data.email.trim().toLowerCase();
    const password = data.password;

    try {
      const loggedInUser = await login({
        email,
        password,
      });

      // Remember email only
      if (rememberMe) {
        localStorage.setItem(
          "nexcart-remembered-email",
          email
        );
      } else {
        localStorage.removeItem(
          "nexcart-remembered-email"
        );
      }

      toast.success(
        `Welcome back, ${loggedInUser.username || "Admin"}!`
      );

      const redirectTo =
        location.state?.from?.pathname || "/dashboard";

      navigate(redirectTo, { replace: true });

    } catch (err) {
      console.error("Login failed:", err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to sign in. Please try again.";

      setError(message);
      toast.error(message);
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

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="text-(--nc-text-secondary) text-sm"
                >
                  Email Address
                </label>

                <div className="mt-2 flex items-center bg-(--nc-input-bg) border border-[#8195A8] rounded-xl px-4 transition-all duration-200 hover:!border-[#00B8DB] focus-within:!border-[#00B8DB] focus-within:ring-1 focus-within:ring-[#00B8DB]">
                  <Mail
                    className="shrink-0 text-(--nc-primary)"
                    size={18}
                  />



              <input
                id="login-email"
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                disabled={loading}
                aria-invalid={Boolean(errors.email)}
                {...register("email", {
                  required: "Please enter your email address.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address.",
                  },
                  onChange: () => setError(""),
                })}
                className="w-full min-w-0 bg-transparent py-4 px-3 text-(--nc-input-text) placeholder:text-(--nc-input-placeholder) outline-none focus:outline-none focus-visible:outline-none"
                    style={{ outline: "none", outlineOffset: 0 }}
              />

                </div>

                {errors.email && (
                  <p role="alert" className="mt-2 text-xs text-(--nc-error)">
                    {errors.email.message}
                  </p>
                )}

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

                <div className="mt-2 flex items-center bg-(--nc-input-bg) border border-[#8195A8] rounded-xl px-4 transition-all duration-200 hover:!border-[#00B8DB] focus-within:!border-[#00B8DB] focus-within:ring-1 focus-within:ring-[#00B8DB]">
                  <Lock
                    className="shrink-0 text-(--nc-primary)"
                    size={18}
                  />


                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    disabled={loading}
                    aria-invalid={Boolean(errors.password)}
                    {...register("password", {
                      required: "Please enter your password.",
                      onChange: () => setError(""),
                    })}
                    className="w-full min-w-0 bg-transparent py-4 px-3 text-(--nc-input-text) placeholder:text-(--nc-input-placeholder) outline-none focus:outline-none focus-visible:outline-none"
                    style={{ outline: "none", outlineOffset: 0 }}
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

                {errors.password && (
                  <p role="alert" className="mt-2 text-xs text-(--nc-error)">
                    {errors.password.message}
                  </p>
                )}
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
            initialEmail={getValues("email")}
            onClose={() => setShowForgotPassword(false)}
          />
        )}

    </div>
  );
}

export default Login;