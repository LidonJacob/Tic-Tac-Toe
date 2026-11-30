import { useNavigate } from "react-router-dom";
import { Gamepad2, Grid3X3 } from "lucide-react";

const Play = () => {
  const navigate = useNavigate();
  return (
    <main className="min-h-[calc(100dvh-60px)] bg-gray-950 text-white px-4 py-12 sm:px-6">
      <section className="max-w-6xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400 text-center">
          Choose Your Game
        </h1>
        <p className="text-gray-400 text-center mt-3 max-w-xl mx-auto">
          Explore Our games and find your next challenge
        </p>
        <div className="grid-grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          <div
            onClick={() => navigate("/game")}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-cyan-500/50 transition-colors"
          >
            <Gamepad2 size={32} className="text-cyan-400 mb-4" />

            <h2 className="text-xl font-bold mb-2">Tic-Tac-Toe</h2>

            <p className="text-gray-400 text-sm">
              Challenge yourself or play against friends in the classic game.
            </p>
            <div className="mt-6 text-cyan-400 text-sm font-semibold">
              Play Now
            </div>
          </div>
          <div
            onClick={() => navigate("/ultimate-game-home")}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-cyan-500/50 transition-colors cursor-pointer"
          >
            <Grid3X3 size={32} className="text-cyan-400 mb-4" />

            <h2 className="text-xl font-bold mb-2">Ultimate Tic-Tac-Toe</h2>

            <p className="text-gray-400 text-sm">
              Take on a deeper strategic challenge with nine interconnected
              boards.
            </p>

            <div className="mt-6 text-cyan-400 text-sm font-semibold">
              Play Now →
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Play;
