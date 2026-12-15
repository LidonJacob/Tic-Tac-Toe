import useUltimateGameLogic from "../hooks/useUltimateGameLogic";
import UltimateGameBoard from "../components/UltimateGameBoard";
import UltimateGameStatus from "../components/UltimateGameStatus";
import UltimateGameControls from "../components/UltimateGameControls";
import SEO from "../../components/SEO";

const UltimateGame = () => {
  const {
    board,
    currentPlayer,
    miniBoardWinners,
    nextMiniBoard,
    winner,
    isDraw,
    handleMove,
    restartGame,
  } = useUltimateGameLogic();

  return (
    <div
      className="min-h-[calc(100dvh-60px)] w-full bg-gray-950 text-white flex flex-col
  items-center justify-center gap-3 px-4 py-3"
    >
      <SEO
        title="Play Ultimate Tic-Tac-Toe | HavenPlay"
        description="Play Ultimate Tic-Tac-Toe on HavenPlay.
          Challenge yourself with nine interconnected mini boards and master the strategy."
        noindex={true}
      />
      <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400 text-center">
        Ultimate Tic-Tac-Toe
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

        <UltimateGameControls onRestart={restartGame} />
      </div>
    </div>
  );
};

export default UltimateGame;
