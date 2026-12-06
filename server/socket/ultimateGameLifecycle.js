import UltimateGame from "../models/ultimateTicTacToe/UltimateGame.js";
import { activeUltimateGames } from "./ultimateMatchmaking.js";

const disconnectTimers = new Map();

const RECONNECT_TIMEOUT = 15 * 1000;

const finishUltimateGame = async (io, game, winner) => {
  game.status = "finished";
  game.winner = winner;
  game.isDraw = false;

  await UltimateGame.findOneAndUpdate(
    { roomId: game.roomId },
    {
      $set: {
        status: game.status,
        winner: game.winner,
        isDraw: game.isDraw,
      },
    },
  );
  io.to(game.roomId).emit("ultimate-game-forfeited", {
    roomId: game.roomId,
    winner,
  });
  activeUltimateGames.delete(game.roomId);
};

export const handleUltimatePlayerDisconnect = (io, socket) => {
  const game = [...activeUltimateGames.values()].find((game) =>
    game.players.some((player) => player.socketId === socket.id),
  );

  if (!game || game.status !== "active") return;

  const disconnectedPlayer = game.players.find(
    (player) => player.socketId === socket.id,
  );

  socket.to(game.roomId).emit("ultimate-opponent-disconnected", {
    timeout: RECONNECT_TIMEOUT / 1000,
  });

  const timer = setTimeout(async () => {
    if (game.status !== "active" || disconnectedPlayer.socketId !== socket.id) {
      return;
    }

    const opponent = game.players.find(
      (player) => player.userId !== disconnectedPlayer.userId,
    );

    if (opponent) {
      await finishUltimateGame(io, game, opponent.symbol);
    }

    disconnectTimers.delete(game.roomId);
  }, RECONNECT_TIMEOUT);

  disconnectTimers.set(game.roomId, timer);
};

export const cancelUltimateDisconnectTimer = (roomId) => {
  const timer = disconnectTimers.get(roomId);

  if (!timer) return;

  clearTimeout(timer);
  disconnectTimers.delete(roomId);
};

export const handleUltimatePlayerLeave = async (io, socket) => {
  const game = [...activeUltimateGames.values()].find((game) =>
    game.players.some((player) => player.socketId === socket.id),
  );

  if (!game || game.status !== "active") return;

  const leavingPlayer = game.players.find(
    (player) => player.socketId === socket.id,
  );

  const opponent = game.players.find(
    (player) => player.userId !== leavingPlayer.userId,
  );

  cancelUltimateDisconnectTimer(game.roomId);
  if (opponent) {
    await finishUltimateGame(io, game, opponent.symbol);
  }
};


