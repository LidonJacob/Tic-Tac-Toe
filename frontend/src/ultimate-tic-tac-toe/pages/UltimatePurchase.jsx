import { useState, useEffect, useCallback, useRef } from "react";
import api from "../../services/api";
import { toast } from "react-toastify";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import LoadingScreen from "../../components/LoadingScreen";
import SEO from "../../components/SEO";

const UltimatePurchase = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUser } = useAuth();
  const reference = searchParams.get("reference");
  const verificationStarted = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(Boolean(reference));
  const [isPurchaseSuccessfull, setIsPurchaseSuccessfull] = useState(false);

  const handlePurchase = async () => {
    setIsLoading(true);

    try {
      const response = await api.post("/payments/ultimate/initialize");

      if (response.data.hasUltimateAccess) {
        setUser((currentUser) => ({
          ...currentUser,
          hasUltimateAccess: true,
        }));

        setIsPurchaseSuccessfull(true);
        return;
      }

      window.location.href = response.data.authorizationUrl;
    } catch (error) {
      console.error("payment Initialization error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to initialize payment. Please try again.",
      );

      setIsLoading(false);
    }
  };

  const handleVerifyPayment = useCallback(async () => {
    try {
      const response = await api.post("/payments/ultimate/verify", {
        reference,
      });

      toast.success(response.data.message);

      setUser((currentUser) => ({
        ...currentUser,
        hasUltimateAccess: response.data.hasUltimateAccess,
      }));

      setIsPurchaseSuccessfull(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to verify payment. Please try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  }, [reference, setUser]);

  const handleRetryVerification = () => {
    verificationStarted.current = true;
    setIsVerifying(true);
    handleVerifyPayment();
  };

  useEffect(() => {
    if (!reference || verificationStarted.current) return;

    verificationStarted.current = true;
    handleVerifyPayment();
  }, [handleVerifyPayment, reference]);

  useEffect(() => {
    const resetLoading = () => setIsLoading(false);

    window.addEventListener("pageshow", resetLoading);

    return () => {
      window.removeEventListener("pageshow", resetLoading);
    };
  }, []);

  if (isVerifying) {
    return (
      <>
        <SEO
          title="Ultimate Tic-Tac-Toe Purchase | HavenPlay"
          description="Unlock permanent premium access to Ultimate Tic-Tac-Toe
          on HavenPlay"
          noindex={true}
        />
        <LoadingScreen message="Verifying Your payment..." />;
      </>
    );
  }

  return (
    <div
      className="relative h-[calc(100dvh-60px)] w-full bg-gray-950
text-white flex flex-col items-center justify-start px-4 py-3 overflow-hidden"
    >
      <SEO
        title="Ultimate Tic-Tac-Toe Purchase | HavenPlay"
        description="Unlock permanent premium access to Ultimate Tic-Tac-Toe
          on HavenPlay"
        noindex={true}
      />
      {!isPurchaseSuccessfull && (
        <div className="max-w-2xl text-center space-y-2 mb-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400">
            Unlock Ultimate Tic-Tac-Toe
          </h1>

          <p className="text-gray-400 text-base sm:text-lg">
            Get permanent access to the full Ultimate Tic-Tac-Toe experience.
          </p>
        </div>
      )}
      <div
        className="w-full max-w-md rounded-2xl border border-cyan-500/30
bg-gray-900 p-4 sm:p-5 shadow-xl shadow-cyan-500/5"
      >
        <button
          onClick={() => navigate("/play")}
          className="px-4 py-2 rounded-lg
  bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold
  shadow-md shadow-cyan-500/20 border border-cyan-400/40
  transition-all duration-200 hover:shadow-cyan-500/40"
        >
          ← Back
        </button>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-semibold text-white">
            Ultimate Tic-Tac-Toe Premium
          </h2>

          <p className="text-gray-400 text-sm">
            One payment. Unlimited access.
          </p>

          {!isPurchaseSuccessfull && (
            <div className="py-1">
              <span className="text-4xl sm:text-5xl font-bold text-cyan-400">
                KES 100
              </span>
              <p className="text-gray-500 text-sm mt-2">One-time payment</p>
            </div>
          )}
          <div className="border-t border-gray-800 pt-3 mt-1 space-y-2">
            {!isPurchaseSuccessfull && (
              <>
                <h3 className="text-white font-semibold">What you'll get</h3>

                <ul className="space-y-1.5 text-gray-300 text-sm">
                  <li className="flex items-center gap-3">
                    <span className="text-cyan-400">✓</span>
                    Permanent access to Ultimate Tic-Tac-Toe
                  </li>

                  <li className="flex items-center gap-3">
                    <span className="text-cyan-400">✓</span>
                    Play against AI opponents
                  </li>

                  <li className="flex items-center gap-3">
                    <span className="text-cyan-400">✓</span>
                    Play online multiplayer
                  </li>

                  <li className="flex items-center gap-3">
                    <span className="text-cyan-400">✓</span>
                    No recurring subscriptions
                  </li>
                </ul>
              </>
            )}
            {isPurchaseSuccessfull && (
              <div
                className="mt-2 rounded-xl border border-emerald-400/30
              bg-emerald-400/10 px-3 py-2 text-center"
              >
                <p className="font-semibold text-cyan-400">
                  Premium Unlocked Successfully!
                </p>
                <p className="mt-1 text-sm text-gray-300">
                  You Now Have access to Ultimate Tic-Tac-Toe
                </p>
              </div>
            )}
            {isPurchaseSuccessfull && (
              <button
                onClick={() => navigate("/ultimate-game-home")}
                className="mt-2 w-full rounded-xl bg-yellow-400 py-2
    font-bold text-gray-950 shadow-lg shadow-yellow-400/10 transition-all duration-200 hover:bg-yellow-300
    hover:shadow-yellow-400/20"
              >
                Play Ultimate Tic-Tac-Toe
              </button>
            )}
          </div>

          {reference && !isVerifying && !isPurchaseSuccessfull && (
            <button
              onClick={handleRetryVerification}
              className="mt-4 w-full rounded-lg bg-cyan-500 py-2.5 font-semibold
            text-gray-950 transition-colors"
            >
              Retry Payment Verification
            </button>
          )}
          {!reference && !isPurchaseSuccessfull && (
            <button
              onClick={handlePurchase}
              disabled={isLoading}
              className="mt-4 w-full rounded-lg bg-cyan-500 py-2.5
  font-bold text-gray-950 hover:bg-cyan-400
  hover:shadow-lg hover:shadow-cyan-500/20
  transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Redirecting to Paystack...
                </span>
              ) : (
                "Unlock Premium - KES 100"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UltimatePurchase;
