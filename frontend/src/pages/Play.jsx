import { useNavigate } from "react-router-dom";
import {
  Gamepad2,
  Grid3X3,
  Search,
  ArrowLeft,
  CircleDot,
  BookOpen,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import SEO from "../components/SEO";

const Play = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const handleUltimateGameClick = () => {
    if (loading) return;

    if (!user) {
      navigate("/account", { state: { from: "/play" } });
      return;
    }

    if (!user.hasUltimateAccess) {
      navigate("/ultimate-purchase");
      return;
    }

    navigate("/ultimate-game-home");
  };

  const handleCrosswordClick = () => {
    if (loading) return;

    if (!user) {
      navigate("/account", { state: { from: "/play" } });
      return;
    }

    navigate("/crossword");
  };

  return (
    <main className="min-h-[calc(100dvh-60px)] bg-gray-950 text-white px-4 py-12 sm:px-6">
      <SEO
        title="Explore Games | HavenPlay"
        canonical="https://tic-tac-toe-fawn-xi-42.vercel.app/play"
        description="Discover classic Tic-Tac-Toe, Ultimate Tic-Tac-Toe, crossword puzzles,
      and more exciting games on HavenPlay."
      />
      <section className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate("/")}
          className="self-start sm:hidden flex items-center gap-2 rounded-lg border
        border-gray-800 px-3 py-2 text-gray-300 hover:text-cyan-400
        hover:border-cyan-500 transition-colors"
        >
          <ArrowLeft />
          Back
        </button>
        <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400 text-center">
          Choose Your Game
        </h1>
        <p className="text-gray-400 text-center mt-3 max-w-xl mx-auto">
          Explore Our games and find your next challenge
        </p>
        <div className="relative max-w-md mx-auto mt-8">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search games..."
            className="w-full bg-gray-900 border border-gray-800 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          <div
            onClick={() => navigate("/game")}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-cyan-500/50 transition-all
            duration-300 hover:translate-y-1 hover:shadow-lg cursor-pointer text-center
            h-full flex flex-col justify-between"
          >
            <Gamepad2 size={32} className="text-cyan-400 mb-4 mx-auto" />

            <h2 className="text-xl font-bold mb-2">Tic-Tac-Toe</h2>

            <p className="text-gray-400 text-sm">
              Challenge yourself or play against friends in the classic game.
            </p>
            <div className="mt-6 text-cyan-400 text-sm font-semibold">
              Play Now →
            </div>
          </div>
          <div
            onClick={handleUltimateGameClick}
            className="bg-gray-900 border border-yellow-500/50 rounded-2xl p-6 hover:border-yellow-400 
            transition-all duration-300 hover:translate-y-1 hover:shadow-lg cursor-pointer
            text-center h-full flex flex-col justify-between"
          >
            <Grid3X3 size={32} className="text-cyan-400 mb-4 mx-auto" />

            <h2 className="text-xl font-bold mb-2">Ultimate Tic-Tac-Toe</h2>

            <p className="text-gray-400 text-sm">
              {loading
                ? "Checking access..."
                : !user
                  ? "Please log in to access this mode."
                  : !user.hasUltimateAccess
                    ? "Unlock this premium mode with a one-time purchase."
                    : "Enjoy the full Ultimate Tic-Tac-Toe experience."}
            </p>

            <div className="mt-6 text-cyan-400 text-sm font-semibold">
              {loading
                ? "Checking..."
                : !user
                  ? "Log In →"
                  : !user.hasUltimateAccess
                    ? "Unlock Now →"
                    : "Play Now →"}
            </div>
          </div>

          <div
            onClick={handleCrosswordClick}
            className="bg-gray-900 border border-yellow-500/50 rounded-2xl p-6
  hover:border-yellow-400 transition-all duration-300 hover:translate-y-1
  hover:shadow-lg cursor-pointer text-center h-full flex flex-col justify-between"
          >
            <BookOpen size={32} className="text-cyan-400 mb-4 mx-auto" />

            <h2 className="text-xl font-bold mb-2 text-white">Crossword</h2>

            <p className="text-gray-300 text-sm">
              {loading
                ? "Checking access..."
                : !user
                  ? "Please log in to access Crossword."
                  : "Enjoy 20 free puzzles, then unlock the remaining 80 with a one-time KES 75 purchase."}
            </p>

            <div className="mt-6 text-cyan-400 text-sm font-semibold">
              {loading ? "Checking..." : !user ? "Log In →" : "Play Now →"}
            </div>
          </div>

          <div
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6 
          hover:border-cyan-500/50 transition-all duration-300 hover:translate-y-1 hover:shadow-lg cursor-pointer text-center h-full flex flex-col justify-between"
          >
            <CircleDot size={32} className="text-cyan-400 mb-4 mx-auto" />
            <h2 className="text-xl font-bold mb-2 text-white">Checkers</h2>
            <p className="text-gray-300 text-sm">
              Challenge friends in this classic strategy game.
            </p>
            <div className="mt-6 text-yellow-400 text-sm font-semibold">
              Coming Soon
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Play;
