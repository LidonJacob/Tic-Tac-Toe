import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Game from "./pages/Game";
import History from "./pages/History";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import Account from "./pages/Account";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Profile from "./pages/Profile";
import OnlineMultiplayer from "./pages/OnlineMultiplayer";
import VerifyEmail from "./pages/VerifyEmail";
import UltimateGame from "./ultimate-tic-tac-toe/pages/UltimateGame";
import UltimateGameHome from "./ultimate-tic-tac-toe/pages/UltimateGameHome";
import UltimateGameModes from "./ultimate-tic-tac-toe/pages/UltimateGameModes";
import UltimateDifficulty from "./ultimate-tic-tac-toe/pages/UltimateDifficulty";
import UltimateGameAI from "./ultimate-tic-tac-toe/pages/UltimateGameAI";
import UltimateOnlineMultiPlayer from "./ultimate-tic-tac-toe/pages/UltimateOnlineMultiplayer";
import Play from "./pages/Play";
import UltimatePurchase from "./ultimate-tic-tac-toe/pages/UltimatePurchase";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <div>
      <Navbar />
      <ToastContainer position="top-right" autoClose={2000} theme="dark" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game" element={<Game />} />
        <Route path="/online" element={<OnlineMultiplayer />} />
        <Route path="/history" element={<History />} />
        <Route path="/account" element={<Account />} />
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
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
