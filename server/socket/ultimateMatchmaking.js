import { randomUUID } from "crypto";
import UltimateGame from "../models/ultimateTicTacToe/UltimateGame.js";

const waitingUltimatePlayers = [];

export const activeUltimateGames = new Map();

const pendingUltimateRematches = new Map();

const ultimateRematchTimers = new Map();

const createInitialUltimateBoard = () =>
  Array.from({ length: 9 }, () => Array(9).fill(""));

const createInitialMiniBoardWinners = () => Array(9).fill(null);

const INITIAL_GAME_STATUS = "active";

const INITIAL_WINNER = null;

const INITIAL_IS_DRAW = false;

const createInitialUltimateGame = (roomId, players) => ({
  roomId,
  board: createInitialUltimateBoard(),
  miniBoardWinners: createInitialMiniBoardWinners(),
  nextMiniBoard: null,
  currentPlayer: "X",
  status: INITIAL_GAME_STATUS,
  winner: INITIAL_WINNER,
  isDraw: INITIAL_IS_DRAW,
  players,
  rematchRequest: [],
});

const createAndStartUltimateRematch = async (io, players) => {
  const roomId = randomUUID();
  const game = createInitialUltimateGame(roomId, players);

  const playerSockets = players.map((player) => {
    const playerSocket = io.sockets.sockets.get(player.socketId);

    if (!playerSocket?.connected) {
      throw new Error("A player has disconnected before rematch started");
    }

    return playerSocket;
  });

  await UltimateGame.create({
    roomId,
    players: players.map(({ userId, symbol }) => ({
      user: userId,
      symbol,
    })),
    board: game.board,
    miniBoardWinners: game.miniBoardWinners,
    nextMiniBoard: game.nextMiniBoard,
    currentPlayer: game.currentPlayer,
    status: game.status,
    winner: game.winner,
    isDraw: game.isDraw,
  });

  if (playerSockets.some((playerSocket) => !playerSocket.connected)) {
    await UltimateGame.deleteOne({ roomId }).catch((cleanupError) => {
      console.error("failed to cleanup rematch record", cleanupError);
    });

    throw new Error("A player has disconnected before the rematch could start");
  }

  try {
    await Promise.all(
      playerSockets.map((playerSocket) => playerSocket.join(roomId)),
    );
  } catch (error) {
    playerSockets.forEach((playerSocket) => playerSocket.leave(roomId));

    await UltimateGame.deleteOne({ roomId }).catch((cleanupError) => {
      console.error("failed to cleanup rematch record", cleanupError);
    });

    throw error;
  }
  activeUltimateGames.set(roomId, game);

  io.to(roomId).emit("ultimate-match-found", {
    roomId,
    players: players.map(({ userId, symbol }) => ({ userId, symbol })),
    gameState: {
      board: game.board,
      miniBoardWinners: game.miniBoardWinners,
      nextMiniBoard: game.nextMiniBoard,
      currentPlayer: game.currentPlayer,
      status: game.status,
      winner: game.winner,
      isDraw: game.isDraw,
    },
  });
  return roomId;
};

export const handleUltimateRematchRequest = async (io, socket, roomId) => {
  const userId = socket.user?._id?.toString();

  if (!userId || typeof roomId !== "string" || !roomId.trim()) return;

  const previousGame = await UltimateGame.findOne({
    roomId,
    status: "finished",
    "players.user": userId,
  });

  if (!previousGame) return;

  const playerIds = previousGame.players.map((player) =>
    player.user.toString(),
  );

  if (!playerIds.includes(userId)) return;

  const opponentId = playerIds.find((id) => id !== userId);

  if (!opponentId) return;

  const opponentSocket = [...io.sockets.sockets.values()].find(
    (connectedSocket) => connectedSocket.user?._id?.toString() === opponentId,
  );
  if (!opponentSocket) {
    socket.emit("ultimate-rematch-opponent-offline");
    return;
  }

  const existingRequest = pendingUltimateRematches.get(roomId);

  if (existingRequest) return;

  pendingUltimateRematches.set(roomId, {
    requesterId: userId,
    opponentId,
    requesterSocketId: socket.id,
    opponentSocketId: opponentSocket.id,
  });

  const timer = setTimeout(() => {
    pendingUltimateRematches.delete(roomId);
    ultimateRematchTimers.delete(roomId);

    io.to(socket.id).emit("ultimate-rematch-expired");
    io.to(opponentSocket.id).emit("ultimate-rematch-expired");
  }, 15 * 1000);

  ultimateRematchTimers.set(roomId, timer);

  opponentSocket.emit("ultimate-rematch-invitation", {
    roomId,
    timeout: 15,
  });

  socket.emit("ultimate-rematch-waiting", {
    roomId,
    timeout: 15,
  });
};

export const handleUltimateRematchResponse = async (io, socket, data) => {
  const { roomId, accepted } = data || {};
  const userId = socket.user?._id?.toString();

  if (!userId || typeof roomId !== "string" || typeof accepted !== "boolean")
    return;

  const request = pendingUltimateRematches.get(roomId);

  if (
    !request ||
    request.opponentId !== userId ||
    request.opponentSocketId !== socket.id
  )
    return;

  const timer = ultimateRematchTimers.get(roomId);

  if (timer) {
    clearTimeout(timer);
    ultimateRematchTimers.delete(roomId);
  }

  pendingUltimateRematches.delete(roomId);

  io.to(request.requesterSocketId).emit(
    accepted ? "ultimate-rematch-accepted" : "ultimate-rematch-rejected",
  );

  socket.emit("ultimate-rematch-response-sent", { accepted });

  if (!accepted) return;

  const previousGame = await UltimateGame.findOne({
    roomId,
    status: "finished",
    "players.user": request.requesterId,
  });

  if (!previousGame) {
    io.to(request.requesterSocketId).emit("ultimate-rematch-error");
    socket.emit("ultimate-rematch-error");
    return;
  }

  const requesterSocket = io.sockets.sockets.get(request.requesterSocketId);

  if (!requesterSocket?.connected) {
    socket.emit("ultimate-rematch-requester-offline");
    return;
  }

  const players = previousGame.players.map((player) => {
    const playerId = player.user.toString();

    return {
      userId: playerId,
      socketId:
        playerId === request.requesterId ? requesterSocket.id : socket.id,
      symbol: player.symbol,
    };
  });

  try {
    await createAndStartUltimateRematch(io, players);
  } catch (error) {
    console.error("failed to start ultimate rematch", error);

    io.to(requesterSocket.id).emit("ultimate-rematch-error");
    socket.emit("ultimate-rematch-error");
  }
};

export const handleUltimateMatchMaking = async (io, socket) => {
  const userId = socket.user?._id?.toString();

  if (!userId) return;

  const alreadyWaiting = waitingUltimatePlayers.some(
    (player) => player.userId === userId,
  );

  if (alreadyWaiting) return;

  while (waitingUltimatePlayers.length > 0) {
    const opponent = waitingUltimatePlayers.shift();

    if (opponent.userId === userId) continue;

    const opponentSocket = io.sockets.sockets.get(opponent.socketId);

    if (!opponentSocket?.connected) continue;

    const roomId = randomUUID();
    const firstPlayerStarts = Math.random() < 0.5;

    const players = [
      {
        userId: opponent.userId,
        socketId: opponent.socketId,
        symbol: firstPlayerStarts ? "X" : "O",
      },
      {
        userId,
        socketId: socket.id,
        symbol: firstPlayerStarts ? "O" : "X",
      },
    ];

    const game = createInitialUltimateGame(roomId, players);

    try {
      await UltimateGame.create({
        roomId,
        players: players.map(({ userId, symbol }) => ({
          user: userId,
          symbol,
        })),
        board: game.board,
        miniBoardWinners: game.miniBoardWinners,
        nextMiniBoard: game.nextMiniBoard,
        currentPlayer: game.currentPlayer,
        status: game.status,
        winner: game.winner,
        isDraw: game.isDraw,
      });
    } catch (error) {
      console.error("failed to save ultimate game", error);
      opponentSocket.emit("ultimate-match-error");
      socket.emit("ultimate-match-error");
      return;
    }

    activeUltimateGames.set(roomId, game);

    opponentSocket.join(roomId);
    socket.join(roomId);

    io.to(roomId).emit("ultimate-match-found", {
      roomId,
      players: players.map(({ userId, symbol }) => ({ userId, symbol })),
      gameState: {
        board: game.board,
        miniBoardWinners: game.miniBoardWinners,
        nextMiniBoard: game.nextMiniBoard,
        currentPlayer: game.currentPlayer,
        status: game.status,
        winner: game.winner,
        isDraw: game.isDraw,
      },
    });

    return;
  }

  waitingUltimatePlayers.push({
    userId,
    socketId: socket.id,
  });

  socket.emit("ultimate-waiting-for-opponent");
};

export const removeWaitingUltimatePlayer = (socket) => {
  const userId = socket.user?._id?.toString();

  if (!userId) return;

  const playerIndex = waitingUltimatePlayers.findIndex(
    (player) => player.userId === userId && player.socketId === socket.id,
  );

  if (playerIndex !== -1) {
    waitingUltimatePlayers.splice(playerIndex, 1);
  }
};
