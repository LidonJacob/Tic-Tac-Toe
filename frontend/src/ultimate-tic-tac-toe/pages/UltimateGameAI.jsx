import { useLocation } from "react-router-dom";
import useUltimateGameLogic from "../hooks/useUltimateGameLogic";
import UltimateGameBoard from "../components/UltimateGameBoard";
import UltimateGameStatus from "../components/UltimateGameStatus";
import UltimateGameControls from "../components/UltimateGameControls";
import SEO from "../../components/SEO";

const UltimateGameAI = () => {
  const location = useLocation();
  const difficulty = location.state?.difficulty || "easy";

  const {
    board,
    currentPlayer,
    miniBoardWinners,
    nextMiniBoard,
    winner,
    isDraw,
    handleMove,
    restartGame,
  } = useUltimateGameLogic("ai", difficulty);

  return (
    <div
      className="min-h-[calc(100dvh-60px)] w-full bg-gray-950 text-white flex flex-col
  items-center justify-center gap-3 px-4 py-3"
    >
      <SEO
        title="Ultimate Tic-Tac-Toe vs AI | HavenPlay"
        description="Challenge the AI in Ultimate Tic-Tac-Toe on HavenPlay.
          Test your strategy and compete across nine mini boards."
        noindex={true}
      />
      <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400 text-center">
        Ultimate Tic-Tac-Toe vs AI
      </h1>
      <div className="flex flex-col lg:flex-row items-center justify-center gap-2 w-full">
        <div className="flex flex-col items-center gap-3">
          <UltimateGameStatus
            currentPlayer={currentPlayer}
            winner={winner}
            isDraw={isDraw}
          />
          <UltimateGameBoard
            board={board}
            miniBoardWinners={miniBoardWinners}
            nextMiniBoard={nextMiniBoard}
            onSquareClick={handleMove}
            isGameOver={Boolean(winner) || isDraw}
          />
        </div>

        <UltimateGameControls onRestart={restartGame} showDifficulty={true} />
      </div>
    </div>
  );
};

export default UltimateGameAI;
