import { useNavigate } from "react-router-dom";
import { Trophy, ArrowLeft } from "lucide-react";
import SEO from "../../components/SEO";

const CrosswordCompletion = () => {
  const navigate = useNavigate();
  return (
    <main className="min-h-[calc(100dvh-60px)] bg-gray-950 text-white px-4 py-6 flex items-center justify-center">
      <SEO
        title="Crossword Completed | HavenPlay"
        description="Congratulations on completing all 100 crossword puzzles on
          HavenPlay!"
        noindex={true}
      />
      <section className="w-full max-w-xl mx-auto bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 text-center">
        <h1
          className="text-2xl sm:text-3xl font-bold text-cyan-400
      mb-3"
        >
          You've completed Crossword!
        </h1>
        <div className="flex justify-center mb-4">
          <Trophy size={40} className="text-cyan-400" />
        </div>
        <p className="text-gray-400 mb-8">
          You can test yourself in our other games{" "}
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate("/game")}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-semibold px-5 py-3 
            rounded-xl transition-colors"
          >
            Play Tic-Tac-Toe
          </button>
          <button
            onClick={() => navigate("/ultimate-game-home")}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-gray-950 
            font-semibold px-5 py-3 rounded-xl transition-colors"
          >
            Play Ultimate Tic-Tac-Toe
          </button>
          <button
            onClick={() => navigate("/play")}
            className="w-full border border-cyan-500 text-cyan-400 
          hover:bg-cyan-500/10 font-semibold px-5 py-3 rounded-xl transition-colors"
          >
            {" "}
            Explore All games{" "}
          </button>
          <button
            onClick={() => navigate("/crossword")}
            className="flex items-center justify-center gap-2 mx-auto mt-3 px-5 py-2.5
  text-gray-300 bg-gray-800 border border-gray-700 rounded-xl
  hover:bg-gray-700 hover:text-white hover:border-cyan-500
  transition-all duration-200"
          >
            <ArrowLeft size={18} />
            Back to Crossword Home
          </button>
        </div>
      </section>
    </main>
  );
};

export default CrosswordCompletion;
