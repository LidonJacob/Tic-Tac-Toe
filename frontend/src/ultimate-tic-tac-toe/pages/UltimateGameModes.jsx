import { useNavigate } from "react-router-dom";
import { Users, Bot, Globe, ArrowRight, ArrowLeft } from "lucide-react";
import SEO from "../../components/SEO";

const UltimateGameModes = () => {
  const navigate = useNavigate();
  return (
    <div
      className="min-h-[calc(100dvh-60px)] bg-gray-950 text-white flex flex-col
    items-center px-4 py-12"
    >
      <SEO
        title="Ultimate Tic-Tac-Toe Game Modes | HavenPlay"
        description="Choose how to play Ultimate Tic-Tac-Toe on HavenPlay: local multiplayer, AI challenges,
          or online multiplayer"
        noindex={true}
      />
      <button
        onClick={() => navigate("/ultimate-game-home")}
        className="self-start sm:hidden flex items-center gap-2 rounded-lg border
        border-gray-800 px-3 py-2 text-gray-300 hover:text-cyan-400
        hover:border-cyan-500 transition-colors"
      >
        <ArrowLeft />
        Back
      </button>
      <h1 className="text-3xl font-bold text-cyan-400">
        {" "}
        Choose Your Game Mode{" "}
      </h1>
      <p className="text-gray-400 mt-3 text-center">
        How would you like to play ultimate Tic-Tac-Toe?
      </p>
      <div className="mt-10 grid w-full max-w-3xl gap-5">
        <button
          type="button"
          onClick={() => navigate("/ultimate-game")}
          className="w-full flex items-center justify-between gap-4
  rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6
  text-left hover:border-cyan-500/50 hover:bg-gray-800
  transition-all duration-200"
        >
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center
    rounded-lg bg-cyan-500/10 text-cyan-400"
            >
              <Users size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Local 2 Player
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Play with a friend on the same device.
              </p>
            </div>
          </div>

          <ArrowRight size={20} className="shrink-0 text-gray-500" />
        </button>

        <button
          type="button"
          onClick={() => navigate("/ultimate-game-difficulty")}
          className="w-full flex items-center justify-between gap-4
  rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6
  text-left hover:border-cyan-500/50 hover:bg-gray-800
  transition-all duration-200"
        >
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center
    rounded-lg bg-cyan-500/10 text-cyan-400"
            >
              <Bot size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">Play vs AI</h2>
              <p className="mt-1 text-sm text-gray-400">
                Challenge the computer and choose your difficulty.
              </p>
            </div>
          </div>

          <ArrowRight size={20} className="shrink-0 text-gray-500" />
        </button>

        <button
          type="button"
          onClick={() => navigate("/ultimate-game-online")}
          className="w-full flex items-center justify-between gap-4
  rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6
  text-left hover:border-cyan-500/50 hover:bg-gray-800
  transition-all duration-200"
        >
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center
    rounded-lg bg-cyan-500/10 text-cyan-400"
            >
              <Globe size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Online Multiplayer
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Challenge another player from anywhere.
              </p>
            </div>
          </div>

          <ArrowRight size={20} className="shrink-0 text-gray-500" />
        </button>
      </div>
    </div>
  );
};

export default UltimateGameModes;
