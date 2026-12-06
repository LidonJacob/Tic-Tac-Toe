import UltimateGame from "../models/ultimateTicTacToe/UltimateGame.js";
import { activeUltimateGames } from "./ultimateMatchmaking.js";
import { cancelUltimateDisconnectTimer } from "./ultimateGameLifecycle.js";

export const handleUltimateGameRejoin = async (io, socket) => {
  const userId = socket.user?._id?.toString();

  if (!userId) return;

  try {
    const savedGame = await UltimateGame.findOne({
      "players.user": userId,
      status: "active",
    });

    if (!savedGame) return;

    const player = savedGame.players.find(
      (entry) => entry.user.toString() === userId,
    );

    if (!player) return;

    let game = activeUltimateGames.get(savedGame.roomId);

    if (!game) {
      const players = savedGame.players.map((entry) => ({
        userId: entry.user.toString(),
        socketId: entry.user.toString() === userId ? socket.id : null,
        symbol: entry.symbol,
      }));

      game = {
        roomId: savedGame.roomId,
        players,
        board: savedGame.board,
        miniBoardWinners: savedGame.miniBoardWinners,
        nextMiniBoard: savedGame.nextMiniBoard,
        currentPlayer: savedGame.currentPlayer,
        status: savedGame.status,
        winner: savedGame.winner,
        isDraw: savedGame.isDraw,
      };
      activeUltimateGames.set(savedGame.roomId, game);
    }
    const runtimePlayer = game.players.find((entry) => entry.userId === userId);
    runtimePlayer.socketId = socket.id;

    cancelUltimateDisconnectTimer(game.roomId);

    socket.join(game.roomId);

    socket.to(game.roomId).emit("ultimate-opponent-reconnected");

    const gameState = {
      board: game.board,
      miniBoardWinners: game.miniBoardWinners,
      nextMiniBoard: game.nextMiniBoard,
      currentPlayer: game.currentPlayer,
      status: game.status,
      winner: game.winner,
      isDraw: game.isDraw,
    };

    socket.emit("ultimate-match-restored", {
      roomId: game.roomId,
      players: game.players.map(({ userId, symbol }) => ({
        userId,
        symbol,
      })),
      gameState,
    });
  } catch (error) {
    console.error("Failed to restore ultimate game:", error);
    socket.emit("ultimate-game-restore-error");
  }
};
