import { useState, useEffect, useCallback } from "react";
import { INITIAL_BOARD } from "../utils/gameConstants";
import {
  getMiniBoardWinner,
  getOverallWinner,
  getNextMiniBoard,
  getAvailableMiniBoards,
  isValidMove,
} from "../utils/gameRules";
import {
  getLegalMoves,
  getEasyMove,
  getMediumMove,
  getHardMove,
} from "../utils/ultimateAi";

const useUltimateGameLogic = (gameMode = "local", difficulty = "easy") => {
  const storageKey =
    gameMode === "ai"
      ? `ultimate-tic-tac-toe-ai-${difficulty}`
      : `ultimate-tic-tac-toe-${gameMode}`;

  const [savedGame] = useState(() => {
    try {
      const savedData = localStorage.getItem(storageKey);

      if (!savedData) return null;

      const game = JSON.parse(savedData);

      const isValid =
        Array.isArray(game.board) &&
        game.board.length === 9 &&
        game.board.every(
          (miniBoard) =>
            Array.isArray(miniBoard) &&
            miniBoard.length === 9 &&
            miniBoard.every((cell) => ["", "X", "O"].includes(cell)),
        ) &&
        Array.isArray(game.miniBoardWinners) &&
        game.miniBoardWinners.length === 9 &&
        ["X", "O"].includes(game.currentPlayer) &&
        (game.winner === null || ["X", "O"].includes(game.winner)) &&
        typeof game.isDraw === "boolean" &&
        (game.nextMiniBoard === null ||
          (Number.isInteger(game.nextMiniBoard) &&
            game.nextMiniBoard >= 0 &&
            game.nextMiniBoard <= 8));

      return isValid ? game : null;
    } catch (error) {
      console.error("Failed to restore Ultimate Tic-Tac-Toe game:", error);
      return null;
    }
  });

  const [board, setBoard] = useState(savedGame?.board ?? INITIAL_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState(
    savedGame?.currentPlayer ?? "X",
  );
  const [miniBoardWinners, setMiniBoardWinners] = useState(
    savedGame?.miniBoardWinners ?? Array(9).fill(null),
  );
  const [nextMiniBoard, setNextMiniBoard] = useState(
    savedGame?.nextMiniBoard ?? null,
  );
  const [winner, setWinner] = useState(savedGame?.winner ?? null);
  const [isDraw, setIsDraw] = useState(savedGame?.isDraw ?? false);

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          board,
          currentPlayer,
          miniBoardWinners,
          nextMiniBoard,
          winner,
          isDraw,
        }),
      );
    } catch (error) {
      console.error("failed to save ultimate Tic-tac-toe game", error);
    }
  }, [
    storageKey,
    board,
    currentPlayer,
    miniBoardWinners,
    nextMiniBoard,
    winner,
    isDraw,
  ]);

  const handleMove = useCallback(
    (miniBoardIndex, squareIndex) => {
      if (winner || isDraw) return;

      if (nextMiniBoard !== null && miniBoardIndex !== nextMiniBoard) return;

      if (!isValidMove(board, miniBoardIndex, squareIndex)) return;

      const newBoard = board.map((miniBoard) => [...miniBoard]);

      newBoard[miniBoardIndex][squareIndex] = currentPlayer;

      setBoard(newBoard);

      const miniBoardWinner = getMiniBoardWinner(newBoard[miniBoardIndex]);

      const newMiniBoardWinners = [...miniBoardWinners];

      if (miniBoardWinner) {
        newMiniBoardWinners[miniBoardIndex] = miniBoardWinner;
        setMiniBoardWinners(newMiniBoardWinners);
      }

      const overallWinner = getOverallWinner(newMiniBoardWinners);

      if (overallWinner) {
        setWinner(overallWinner);
      }

      const isGameDraw =
        !overallWinner && getAvailableMiniBoards(newBoard).length === 0;

      if (isGameDraw) {
        setIsDraw(true);
      }

      if (overallWinner || isGameDraw) return;

      const nextBoard = getNextMiniBoard(newBoard, squareIndex);

      setNextMiniBoard(nextBoard);

      setCurrentPlayer((prevPlayer) => (prevPlayer === "X" ? "O" : "X"));
    },
    [winner, isDraw, nextMiniBoard, board, miniBoardWinners, currentPlayer],
  );

  useEffect(() => {
    if (gameMode !== "ai") return;
    if (currentPlayer !== "O") return;
    if (winner || isDraw) return;

    const legalMoves = getLegalMoves(board, nextMiniBoard);

    const selectedMove =
      difficulty === "hard"
        ? getHardMove(board, nextMiniBoard)
        : difficulty === "medium"
          ? getMediumMove(board, legalMoves)
          : getEasyMove(legalMoves);

    if (!selectedMove) return;

    const timer = setTimeout(() => {
      handleMove(selectedMove.miniBoardIndex, selectedMove.squareIndex);
    }, 900);

    return () => clearTimeout(timer);
  }, [
    gameMode,
    currentPlayer,
    winner,
    isDraw,
    board,
    nextMiniBoard,
    handleMove,
    difficulty,
  ]);

  const restartGame = () => {
    setBoard(
      Array(9)
        .fill(null)
        .map(() => Array(9).fill("")),
    );
    setCurrentPlayer("X");
    setMiniBoardWinners(Array(9).fill(null));
    setNextMiniBoard(null);
    setWinner(null);
    setIsDraw(false);
  };

  return {
    gameMode,
    difficulty,
    board,
    currentPlayer,
    miniBoardWinners,
    nextMiniBoard,
    winner,
    isDraw,
    handleMove,
    restartGame,
  };
};

export default useUltimateGameLogic;
