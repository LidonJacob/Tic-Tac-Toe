import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { uploadAvatar } from "../services/cloudinary";
import api from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../context/useAuth";
import compressImage from "../utils/compressImage";
import { GoogleLogin } from "@react-oauth/google";
import { UserRound } from "lucide-react";
import SEO from "../components/SEO";

const Account = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";
  const { setUser } = useAuth();

  const [activeTab, setActiveTab] = useState("login");
  const [rememberMe, setRememberMe] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const passwordsMatch = password === confirmPassword;
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authCooldown, setAuthCooldown] = useState(0);

  useEffect(() => {
    if (authCooldown <= 0) return;

    const timer = setInterval(() => {
      setAuthCooldown((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [authCooldown]);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const response = await api.post("/auth/google", {
        credential: credentialResponse.credential,
        mode: activeTab,
      });

      toast.success(response.data.message);
      setUser(response.data.user);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (error.response?.status === 429) {
        setAuthCooldown(error.response.data.retryAfter);
      }
      console.error("Google Authentication error:", error);
      toast.error(error.response?.data?.message || "Google Login Failed");
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const username = formData.get("username");
    const password = formData.get("password");

    try {
      if (activeTab === "register") {
        let avatarUrl = "";

        if (avatar) {
          const compressedAvatar = await compressImage(avatar);
          avatarUrl = await uploadAvatar(compressedAvatar);
        }

        const response = await api.post("/auth/register", {
          email,
          username,
          password,
          avatar: avatarUrl,
        });

        toast.success(response.data.message);
        navigate("/verify-email", { state: { email } });
      } else {
        const response = await api.post("/auth/login", {
          email,
          password,
          rememberMe,
        });
        toast.success(response.data.message);
        setUser(response.data.user);
        navigate(redirectTo, { replace: true });
      }
    } catch (error) {
      if (error.response?.status === 429) {
        setAuthCooldown(error.response.data.retryAfter);
      }

      console.error("Authentication error:", error);
      toast.error(
        error.response?.data?.message ||
          "Something went wrong please try again",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) {
      return;
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(selectedImage.type)) {
      toast.error("Please select a valid image file");
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      toast.error("Image size should not exceed 5MB");
      return;
    }

    setAvatar(selectedImage);
    setAvatarPreview(URL.createObjectURL(selectedImage));
  };

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);
  return (
    <div className="min-h-[calc(100dvh-60px)] bg-gray-950 flex items-center justify-center px-4 py-8">
      <SEO
        title="Account | HavenPlay"
        description="Log in or create your HavenPlay account to access games,
      puzzles, and multiplayer experiences."
        noindex={true}
      />
      <div
        className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl
        p-6 sm:p-8 shadow-xl"
      >
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold text-white mb-2">
            {activeTab === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-gray-400">
            {activeTab === "login"
              ? "Sign in to continue your experience."
              : "Join HavenPlay and start playing"}
          </p>
        </div>
        <div className="grid grid-cols-2 bg-gray-950 p-1 rounded-xl mb-4">
          <button
            onClick={() => setActiveTab("login")}
            className={`py-3 rounded-lg font-semibold ${
              activeTab === "login"
                ? "bg-cyan-500 text-gray-950"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`py-3 rounded-lg font-semibold ${
              activeTab === "register"
                ? "bg-cyan-500 text-gray-950"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Register
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          {activeTab === "register" && (
            <div className="flex items-center gap-4">
              <input
                type="file"
                id="avatar"
                name="avatar"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />

              <label htmlFor="avatar" className="cursor-pointer shrink-0">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile preview"
                    className="w-20 h-20 rounded-full object-cover border-2 border-cyan-500 
                    hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-linear-to-br from-gray-800 to-gray-950 border-2 border-dashed border-cyan-500/60 flex items-center justify-center hover:border-cyan-400 hover:scale-105 transition-all">
                    <UserRound
                      size={32}
                      className="text-white"
                      strokeWidth={2.5}
                    />
                  </div>
                )}
              </label>

              <div className="flex flex-col items-start gap-1">
                <p className="text-sm font-medium text-gray-300">
                  Profile Picture
                </p>
                <p className="text-xs text-gray-500">
                  JPG, PNG or WEBP (max 5MB)
                </p>
                <label
                  htmlFor="avatar"
                  className="px-4 py-2 bg-cyan-500 text-gray-950 text-sm font-bold rounded-lg 
                cursor-pointer hover:bg-cyan-400 transition-colors shadow-md"
                >
                  Choose Photo
                </label>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium
    text-gray-300 mb-1"
            >
              Email Address
            </label>
            <input
              type="email"
              id="login-email"
              name="email"
              placeholder="me@gmail.com"
              autoComplete="email"
              required
              className="w-full px-4 py-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white placeholder-gray-500 
              focus:outline-none focus:border-cyan-500 focus:ring-1 
              focus:ring-cyan-500 transition-colors"
            />
          </div>
          {activeTab === "register" && (
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                {" "}
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className="w-full px-4 py-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none 
                focus:border-cyan-500 focus:ring-1 
                focus:ring-cyan-500 transition-colors"
                required
              />
            </div>
          )}
          <div className="relative">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-300 mb-1"
            >
              {activeTab === "login" ? "Password" : "Create Password"}
            </label>
            <input
              type={showPassword ? "text" : "password"}
              minLength={8}
              value={password}
              id="password"
              name="password"
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                activeTab === "login" ? "current-password" : "new-password"
              }
              required
              className="w-full px-4 py-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 
          focus:ring-cyan-500 transition-colors"
            />
            {activeTab === "login" && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-sm text-cyan-400 hover:text-cyan-300"
                >
                  Forgot Password?
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-sm font-medium text-cyan-400 hover:text-cyan-300"
            >
              {" "}
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {activeTab === "register" && (
            <div className="relative">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Confirm Password
              </label>
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                required
                className="w-full px-4 py-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 
            focus:ring-1 focus:ring-cyan-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-9 text-sm font-medium text-cyan-400 hover:text-cyan-300"
              >
                {" "}
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
              {confirmPassword && !passwordsMatch && (
                <p className="text-red-500 text-sm mt-2">
                  Passwords do not match
                </p>
              )}
            </div>
          )}
          {activeTab === "login" && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="rememberMe"
                name="remember-me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label htmlFor="rememberMe" className="text-gray-300 text-sm">
                Remember Me
              </label>
            </div>
          )}
          <button
            type="submit"
            disabled={
              isSubmitting ||
              authCooldown > 0 ||
              (activeTab === "register" &&
                (!confirmPassword || !passwordsMatch))
            }
            className="w-full py-3 bg-cyan-500 rounded-lg text-gray-950
    font-semibold hover:bg-cyan-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {authCooldown > 0
              ? `Try again in ${Math.floor(authCooldown / 60)}:${String(authCooldown % 60).padStart(2, "0")}`
              : isSubmitting
                ? activeTab === "login"
                  ? "Logging in..."
                  : "Creating Account..."
                : activeTab === "login"
                  ? "Login"
                  : "Register"}
          </button>
        </form>
        <div className="my-3 flex flex-col gap-3">
          <div className="flex items-center gap-3 w-full">
            <div className="flex-1 h-px bg-gray-700"></div>
            <span className="text-gray-500 text-sm">OR CONTINUE WITH</span>
            <div className="flex-1 h-px bg-gray-700"></div>
          </div>

          {authCooldown > 0 ? (
            <button
              type="button"
              disabled
              className="w-full py-3 px-4 rounded-lg border
            border-gray-600 bg-gray-800 text-gray-400 font-medium opacity-60 cursor-not-allowed"
            >
              {activeTab === "register"
                ? "Google Registration not available during cooldown"
                : "Google Login not available during cooldown"}
            </button>
          ) : (
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error("Google login failed")}
              text={activeTab === "login" ? "signin_with" : "signup_with"}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Account;
