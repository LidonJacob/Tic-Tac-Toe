import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import LoadingScreen from "../../components/LoadingScreen";
import SEO from "../../components/SEO";

import {
  initializeCrosswordPayment,
  verifyCrosswordPayment,
} from "../services/crosswordService";

const CrosswordPurchase = () => {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const reference = searchParams.get("reference");
  const verificationStarted = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(Boolean(reference));
  const [isPurchaseSuccessful, setIsPurchaseSuccessful] = useState(false);

  const handlePurchase = async () => {
    setIsLoading(true);

    try {
      const response = await initializeCrosswordPayment();

      if (response.hasCrosswordAccess) {
        setIsPurchaseSuccessful(true);
        return;
      }

      window.location.href = response.authorizationUrl;
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to Initialize payment, please try again",
      );
      setIsLoading(false);
    }
  };

  const handleVerifyPayment = useCallback(async () => {
    try {
      const response = await verifyCrosswordPayment(reference);

      toast.success(response.message);
      setIsPurchaseSuccessful(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to verify payment. Please try again",
      );
    } finally {
      setIsVerifying(false);
    }
  }, [reference]);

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

  const handleRetryVerification = () => {
    verificationStarted.current = true;
    setIsVerifying(true);
    handleVerifyPayment();
  };

  if (isVerifying) {
    return (
      <>
        <SEO
          title="Crossword Premium Purchase | HavenPlay"
          description="Unlock all 100 crossword puzzles on HavenPlay with one-time
          premium purchase"
          noindex={true}
        />
        <LoadingScreen message="Verifying Your payment" />;
      </>
    );
  }

  return (
    <div className="relative min-h-[calc(100dvh-60px)] w-full bg-gray-950 text-white flex flex-col items-center justify-center px-4 py-6">
      <SEO
        title="Crossword Premium Purchase | HavenPlay"
        description="Unlock all 100 crossword puzzles on HavenPlay with one-time
          premium purchase"
        noindex={true}
      />
      <button
        onClick={() => navigate("/crossword/play?puzzleNumber=20")}
        className="absolute left-4 top-4 px-4 py-2 rounded-lg
  bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold
  shadow-md shadow-cyan-500/20 border border-cyan-400/40
  transition-all duration-200 hover:shadow-cyan-500/40"
      >
        ← Back
      </button>
      <div className="w-full max-w-md rounded-2xl border border-cyan-500/30 bg-gray-900 p-5 shadow-xl">
        <div className="text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-cyan-400">
            Unlock Crossword Premium
          </h1>

          <p className="text-gray-400">
            Complete your journey through all 100 crossword puzzles.
          </p>

          {!isPurchaseSuccessful && (
            <>
              <div className="py-3">
                <span className="text-4xl font-bold text-cyan-400">KES 75</span>
                <p className="text-gray-500 text-sm mt-2">
                  One-time payment. No subscriptions.
                </p>
              </div>

              <ul className="text-sm text-gray-300 text-left space-y-2 border-t border-gray-800 pt-4">
                <li>✓ Unlock puzzles 21–100</li>
                <li>✓ Permanent premium access</li>
                <li>✓ Continue your crossword journey</li>
              </ul>
            </>
          )}

          {isPurchaseSuccessful && (
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4">
              <p className="font-semibold text-cyan-400">
                Crossword Premium Unlocked!
              </p>
              <p className="text-sm text-gray-300 mt-2">
                You now have access to all 100 puzzles.
              </p>
            </div>
          )}

          {isPurchaseSuccessful && (
            <button
              onClick={() => navigate("/crossword")}
              className="w-full rounded-xl bg-cyan-500 py-3 font-bold text-gray-950 hover:bg-cyan-400"
            >
              Return to Crossword
            </button>
          )}

          {reference && !isVerifying && !isPurchaseSuccessful && (
            <button
              onClick={handleRetryVerification}
              className="w-full rounded-xl bg-cyan-500 py-3 font-semibold text-gray-950 hover:bg-cyan-400"
            >
              Retry Payment Verification
            </button>
          )}

          {!reference && !isPurchaseSuccessful && (
            <button
              onClick={handlePurchase}
              disabled={isLoading}
              className="w-full rounded-xl bg-cyan-500 py-3 font-bold text-gray-950 hover:bg-cyan-400 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Redirecting to Paystack...
                </span>
              ) : (
                "Unlock Premium - KES 75"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CrosswordPurchase;
