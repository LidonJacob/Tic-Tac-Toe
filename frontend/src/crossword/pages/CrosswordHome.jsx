import { useNavigate } from "react-router-dom";
import LoadingScreen from "../../components/LoadingScreen";
import useCrosswordProgress from "../hooks/useCrosswordProgress";
import { BookOpen, Crown, Brain } from "lucide-react";
import SEO from "../../components/SEO";

const CrosswordHome = () => {
  const navigate = useNavigate();

  const { completedPuzzles, hasPremiumAccess, loading, error } =
    useCrosswordProgress();

  if (loading) {
    return (
      <>
        <SEO
          title="Crossword Puzzles | HavenPlay"
          description="Challenge your mind with 100 crossword puzzles across different topics and difficulty
      levels on HavenPlay."
          noindex={true}
        />
        <LoadingScreen message="Loading Your crossword Progress..." />;
      </>
    );
  }

  return (
    <main className="relative min-h-[calc(100dvh-60px)] bg-gray-950 text-white px-4 py-4 sm:py-6">
      <SEO
        title="Crossword Puzzles | HavenPlay"
        description="Challenge your mind with 100 crossword puzzles across different topics and difficulty
      levels on HavenPlay."
        noindex={true}
      />
      <button
        onClick={() => navigate("/play")}
        className="absolute left-4 top-4 px-4 py-2 rounded-lg
  bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold
  shadow-md shadow-cyan-500/20 border border-cyan-400/40
  transition-all duration-200 hover:shadow-cyan-500/40"
      >
        ← Back
      </button>
      <section className="max-w-6xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-cyan-400 text-center">
          Crossword
        </h1>
        <p className="text-gray-400 text-center mt-2 max-w-xl mx-auto">
          Challenge your mind, explore new topics, and complete your crossword
          journey one puzzle at a time
        </p>
        <div className="mt-6 bg-gray-900 border border-gray-800 rounded-2xl p-4 sm:p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white">Your Progress</h2>
            <span className="text-sm text-cyan-400">
              {loading
                ? "loading progress..."
                : error
                  ? "progress unavailable"
                  : `${completedPuzzles.length}/100 completed`}
            </span>
          </div>

          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-cyan-400 h-2 rounded-full transition-all duration-500"
              style={{
                width: `${(completedPuzzles.length / 100) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <button
            onClick={() => navigate("/crossword/play")}
            className="bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-semibold
          px-8 py-3 rounded-xl transition-colors duration-200"
          >
            Start Playing
          </button>

          <button
            onClick={() => navigate("/crossword-purchase")}
            disabled={hasPremiumAccess || loading}
            className="bg-yellow-500 hover:bg-yellow-400 text-gray-950
  font-semibold px-8 py-3 rounded-xl transition-colors duration-200
  disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {hasPremiumAccess ? "Premium Unlocked" : "Unlock Premium - KES 75"}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6
          hover:border-green-500/50 transition-all duration-300
          text-center flex flex-col items-center"
          >
            <div
              className="w-12 h-12 rounded-xl bg-green-500/10
            flex items-center justify-center mb-4"
            >
              <BookOpen size={24} className="text-green-400" />
            </div>
            <h3 className="text-green-400 font-semibold mb-2">Free Access</h3>
            <p className="text-gray-400 text-sm">
              Enjoy the first 20 crossword puzzles for free.
            </p>
          </div>

          <div
            className="bg-gray-900 border border-yellow-500/40 rounded-2xl p-6
          hover:border-yellow-400 transition-all duration-300
          text-center flex flex-col items-center"
          >
            <div
              className="w-12 h-12 rounded-xl bg-yellow-500/10
            flex items-center justify-center mb-4"
            >
              <Crown size={24} className="text-yellow-400" />
            </div>
            <h3 className="text-yellow-400 font-semibold mb-2">
              Premium Access
            </h3>
            <p className="text-gray-400 text-sm">
              Unlock the remaining 80 puzzles with a one-time KES 75 purchase.
            </p>
            <button
              onClick={() => navigate("/crossword-purchase")}
              disabled={hasPremiumAccess || loading}
              className="mt-4 rounded-lg bg-yellow-500 px-5 py-2 text-sm
  font-semibold text-gray-950 hover:bg-yellow-400
  disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {hasPremiumAccess ? "Premium Unlocked" : "Unlock Premium"}
            </button>
          </div>
          <div
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6
  hover:border-cyan-500/50 transition-all duration-300 text-center flex flex-col items-center"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-4">
              <Brain size={24} className="text-cyan-400" />
            </div>

            <h3 className="text-cyan-400 font-semibold mb-2">
              Three Difficulty Levels
            </h3>

            <p className="text-gray-400 text-sm">
              Explore Easy, Medium, and Hard puzzles, with each level offering
              new challenges to test and improve your vocabulary.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default CrosswordHome;
