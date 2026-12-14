import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import LoadingScreen from "./components/LoadingScreen";
const Home = lazy(() => import("./pages/Home"));
const Game = lazy(() => import("./pages/Game"));
const History = lazy(() => import("./pages/History"));
const NotFound = lazy(() => import("./pages/NotFound"));
import Navbar from "./components/Navbar";
const Account = lazy(() => import("./pages/Account"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const Profile = lazy(() => import("./pages/Profile"));
const OnlineMultiplayer = lazy(() => import("./pages/OnlineMultiplayer"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const UltimateGame = lazy(
  () => import("./ultimate-tic-tac-toe/pages/UltimateGame"),
);
const UltimateGameHome = lazy(
  () => import("./ultimate-tic-tac-toe/pages/UltimateGameHome"),
);
const UltimateGameModes = lazy(
  () => import("./ultimate-tic-tac-toe/pages/UltimateGameModes"),
);
const UltimateDifficulty = lazy(
  () => import("./ultimate-tic-tac-toe/pages/UltimateDifficulty"),
);
const UltimateGameAI = lazy(
  () => import("./ultimate-tic-tac-toe/pages/UltimateGameAI"),
);
const UltimateOnlineMultiPlayer = lazy(
  () => import("./ultimate-tic-tac-toe/pages/UltimateOnlineMultiplayer"),
);
const Play = lazy(() => import("./pages/Play"));
const UltimatePurchase = lazy(
  () => import("./ultimate-tic-tac-toe/pages/UltimatePurchase"),
);
const CrosswordHome = lazy(() => import("./crossword/pages/CrosswordHome"));
const CrosswordPlay = lazy(() => import("./crossword/pages/CrosswordPlay"));
const CrosswordCompletion = lazy(
  () => import("./crossword/pages/CrosswordCompletion"),
);
const CrosswordPurchase = lazy(
  () => import("./crossword/pages/CrosswordPurchase"),
);
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <div>
      <Navbar />
      <ToastContainer position="top-right" autoClose={2000} theme="dark" />
      <Suspense fallback={<LoadingScreen message="Loading HavenPlay" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game" element={<Game />} />
          <Route path="/online" element={<OnlineMultiplayer />} />
          <Route path="/history" element={<History />} />
          <Route path="/account" element={<Account />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/ultimate-game-home"
            element={
              <ProtectedRoute requiredUltimateAccess>
                <UltimateGameHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ultimate-game"
            element={
              <ProtectedRoute requiredUltimateAccess>
                <UltimateGame />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ultimate-game-modes"
            element={
              <ProtectedRoute requiredUltimateAccess>
                <UltimateGameModes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ultimate-game-difficulty"
            element={
              <ProtectedRoute requiredUltimateAccess>
                <UltimateDifficulty />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ultimate-game-ai"
            element={
              <ProtectedRoute requiredUltimateAccess>
                <UltimateGameAI />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ultimate-game-online"
            element={
              <ProtectedRoute requiredUltimateAccess>
                <UltimateOnlineMultiPlayer />
              </ProtectedRoute>
            }
          />
          <Route path="/play" element={<Play />} />
          <Route
            path="/ultimate-purchase"
            element={
              <ProtectedRoute>
                <UltimatePurchase />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crossword"
            element={
              <ProtectedRoute>
                <CrosswordHome />{" "}
              </ProtectedRoute>
            }
          />
          <Route
            path="/crossword/play"
            element={
              <ProtectedRoute>
                <CrosswordPlay />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crossword/completed"
            element={
              <ProtectedRoute>
                {" "}
                <CrosswordCompletion />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crossword-purchase"
            element={
              <ProtectedRoute>
                <CrosswordPurchase />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
