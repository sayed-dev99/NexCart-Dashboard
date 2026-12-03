
import { useState } from "react";
import { Mail, Lock, X, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";

import {
  sendPasswordResetOtp,
  verifyPasswordResetOtp,
} from "../../api/auth";

export default function ForgotPassword({
  onClose,
  initialEmail = "",
}) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputClass =
    "w-full rounded-xl border border-[#BDD0DD] bg-(--nc-input-bg) text-(--nc-input-text) px-4 py-3 outline-none focus:border-(--nc-primary) transition-colors";

  const buttonClass =
    "w-full py-3 rounded-xl bg-(--nc-primary) text-(--nc-button-text) font-semibold hover:bg-(--nc-primary-light) transition-colors disabled:opacity-50";

  async function handleSendOtp(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendPasswordResetOtp({
        email: email.trim().toLowerCase(),
      });

      toast.success("Verification code sent!");
      setStep(2);


        } catch (err) {
        console.error("OTP Error:", err);

        setError(
            "Unable to send the verification code. Please try again later."
        );
        }
    
    finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await verifyPasswordResetOtp({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword,
      });

      toast.success("Password reset successfully!");
      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-title"
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-(--nc-surface) text-(--nc-text-primary) p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label="Close"
          className="absolute top-5 right-5 text-(--nc-text-secondary) hover:text-(--nc-primary)"
        >
          <X size={24} />
        </button>

        {/* Header Icon */}

        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-2xl bg-(--nc-primary)/10 flex items-center justify-center text-(--nc-primary)">
            {step === 1 ? (
              <Mail size={30} />
            ) : step === 2 ? (
              <Lock size={30} />
            ) : (
              <ShieldCheck size={34} />
            )}
          </div>
        </div>

        {/* Step 1 - Send OTP */}

        {step === 1 && (
          <>
            <h2 id="reset-title" className="text-2xl font-bold text-center">
              Forgot Password?
            </h2>

            <p className="text-sm text-(--nc-text-secondary) text-center mt-3 mb-6">
              Enter your email address and we will send
              you a verification code.
            </p>

            <form
              onSubmit={handleSendOtp}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                  autoComplete="email"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={buttonClass}
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </form>
          </>
        )}

        {/* Step 2 - Reset Password */}

        {step === 2 && (
          <>
            <h2 id="reset-title" className="text-2xl font-bold text-center">
              Reset Password
            </h2>

            <p className="text-sm text-(--nc-text-secondary) text-center mt-3 mb-6">
              Enter the verification code sent to
              <br />
              <strong>{email}</strong>
            </p>

            <form
              onSubmit={handleResetPassword}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm mb-2">
                  Verification Code
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP code"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm mb-2">
                  New Password
                </label>

                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) =>
                    setNewPassword(e.target.value)
                  }
                  placeholder="Enter new password"
                  className={inputClass}
                  minLength={8}
                  required
                />
              </div>

              <div>
                <label className="block text-sm mb-2">
                  Confirm Password
                </label>

                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  placeholder="Confirm new password"
                  className={inputClass}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={buttonClass}
              >
                {loading
                  ? "Resetting..."
                  : "Reset Password"}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setError("");
                  setOtp("");
                  setStep(1);
                }}
                className="w-full text-sm text-(--nc-primary-hover) hover:underline"
              >
                Request a new code
              </button>
            </form>
          </>
        )}

        {/* Step 3 - Success */}

        {step === 3 && (
          <div className="text-center">
            <h2 id="reset-title" className="text-2xl font-bold">
              Password Changed!
            </h2>

            <p className="text-sm text-(--nc-text-secondary) mt-3 mb-6">
              Your password has been successfully reset.
              You can now sign in with your new password.
            </p>

            <button
              onClick={onClose}
              className={buttonClass}
            >
              Back to Login
            </button>
          </div>
        )}

        {/* Error Message */}

        {error && (
          <div role="alert" className="mt-4 rounded-xl bg-red-500/10 text-(--nc-error) text-sm text-center p-3">
            {error}
          </div>
        )}

        {step !== 3 && (
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-full mt-5 text-sm text-(--nc-primary-hover) hover:underline"
          >
            Back to Login
          </button>
        )}
      </div>
    </div>
  );
}
