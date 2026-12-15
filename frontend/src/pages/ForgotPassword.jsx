import { useState, useEffect } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import SEO from "../components/SEO";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [stage, setStage] = useState("request");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resendCooldown, setResendCooldown] = useState(60);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (stage !== "reset" || resendCooldown <= 0) return;

    const timer = setTimeout(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [stage, resendCooldown]);

  const handleResendCode = async () => {
    setIsResending(true);

    try {
      const response = await api.post("/auth/forgot-password", { email });

      toast.success(response.data.message);
      setCode("");
      setResendCooldown(60);
    } catch (error) {
      if (error.response?.status === 429) {
        setResendCooldown(error.response.data.retryAfter);
      }

      toast.error(
        error.response?.data?.message || "Failed to resend reset code",
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/forgot-password", { email });

      toast.success(response.data.message);
      setStage("reset");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to request password reset",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    if (newPassword.length < 8) {
      return toast.error("Password must be at least 8 characters");
    }

    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/reset-password", {
        email,
        code,
        newPassword,
      });

      toast.success(response.data.message);
      navigate("/account");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100dvh-60px)] bg-gray-950 flex items-center justify-center px-4 py-4">
      <SEO
        title="Reset Password | HavenPlay"
        description="Securely reset your HavenPlay account password."
        noindex={true}
      />
      <div className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl p-5 sm:p-6 shadow-xl">
        <button
          type="button"
          onClick={() => navigate("/account")}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-300 bg-gray-800/70 border border-gray-700 hover:text-cyan-400 
          hover:border-cyan-500/50 transition-colors mb-3"
        >
          <span className="text-lg leading-none">←</span>
          Back to Home
        </button>
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold text-white mb-2">
            {stage === "request" ? "Forgot Password?" : "Reset Your Password"}
          </h1>

          <p className="text-gray-400">
            {stage === "request"
              ? "Enter your email address and we'll send you a reset code."
              : `Enter the reset code sent to ${email} and choose a new password.`}
          </p>
        </div>

        {stage === "request" ? (
          <form onSubmit={handleRequestCode} className="space-y-2.5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                pattern="^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-semibold rounded-xl py-2.5 transition disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending Code...
                </span>
              ) : (
                "Send Reset Code"
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-2.5">
            <div>
              <label
                htmlFor="code"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Reset Code
              </label>

              <input
                id="code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]{6}"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter your 6-digit code"
                required
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 text-white tracking-widest outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                New Password
              </label>

              <div className="relative">
                <input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter your new password"
                  minLength={8}
                  required
                  className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 pr-12 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition-colors"
                >
                  {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  minLength={8}
                  required
                  className="w-full bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 pr-12 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-semibold rounded-xl py-2.5 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Resetting Password...
                </span>
              ) : (
                "Reset Password"
              )}
            </button>

            <button
              type="button"
              onClick={handleResendCode}
              disabled={resendCooldown > 0 || isResending}
              className="w-full py-2.5 rounded-xl border border-cyan-500 text-cyan-400 font-semibold hover:bg-cyan-500 hover:text-gray-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-cyan-400"
            >
              {isResending
                ? "Sending Code..."
                : resendCooldown > 0
                  ? `Resend Code in ${resendCooldown}s`
                  : "Resend Reset Code"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
