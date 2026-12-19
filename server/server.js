import "dotenv/config";
import { createServer } from "node:http";
import { Server } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.js";
import { socketAuth } from "./socket/socketAuth.js";
import UltimatePurchase from "./models/ultimateTicTacToe/UltimatePurchase.js";
import {
  handleMatchMaking,
  removeWaitingPlayer,
  handlePlayerReconnect,
} from "./socket/matchmaking.js";

import {
  handleUltimateMatchMaking,
  removeWaitingUltimatePlayer,
  handleUltimateRematchRequest,
  handleUltimateRematchResponse,
} from "./socket/ultimateMatchmaking.js";

import { handleUltimateMove } from "./socket/ultimateGameHandler.js";

import {
  handleMakeMove,
  handleRematchRequest,
  handlePlayerDisconnect,
} from "./socket/gameHandler.js";

import { handleUltimateGameRejoin } from "./socket/ultimateGameRejoin.js";
import {
  handleUltimatePlayerDisconnect,
  handleUltimatePlayerLeave,
} from "./socket/ultimateGameLifecycle.js";
import {
  handleUserConnection,
  handleUserDisconnection,
} from "./socket/presence.js";

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  },
});
io.use(socketAuth);

io.on("connection", (socket) => {
  handleUserConnection(io, socket);
  const requireUltimateAccess = async () => {
    const purchase = await UltimatePurchase.findOne({
      user: socket.user?._id,
      status: "success",
    });

    if (purchase) return true;

    socket.emit("ultimate-access-required", {
      message: "Ultimate Tic-Tac-Toe requires premium access",
    });
    return false;
  };

  handlePlayerReconnect(io, socket);

  socket.on("cancel-ultimate-match", () => {
    removeWaitingUltimatePlayer(socket);
  });

  socket.on("find-match", () => {
    handleMatchMaking(io, socket);
  });

  socket.on("find-ultimate-match", async () => {
    if (!(await requireUltimateAccess())) return;
    handleUltimateMatchMaking(io, socket);
  });

  socket.on("leave-ultimate-game", () => {
    handleUltimatePlayerLeave(io, socket);
  });

  socket.on("rejoin-ultimate-game", async () => {
    if (!(await requireUltimateAccess())) return;
    handleUltimateGameRejoin(io, socket);
  });

  socket.on("make-ultimate-move", async (moveData) => {
    if (!(await requireUltimateAccess())) return;
    handleUltimateMove(io, socket, moveData);
  });

  socket.on("disconnect", () => {
    handleUserDisconnection(io ,socket);
    removeWaitingPlayer(socket);
    removeWaitingUltimatePlayer(socket);
    handleUltimatePlayerDisconnect(io, socket);
    handlePlayerDisconnect(io, socket);
  });

  socket.on("make-move", (moveData) => {
    handleMakeMove(io, socket, moveData);
  });

  socket.on("request-rematch", (data) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) return;

    handleRematchRequest(io, socket, data.roomId);
  });

  socket.on("request-ultimate-rematch", async (data) => {
    if (!(await requireUltimateAccess())) return;
    if (!data || typeof data !== "object" || Array.isArray(data)) return;

    handleUltimateRematchRequest(io, socket, data.roomId);
  });

  socket.on("respond-ultimate-rematch", async (data) => {
    if (!(await requireUltimateAccess())) return;
    if (!data || typeof data !== "object" || Array.isArray(data)) return;

    handleUltimateRematchResponse(io, socket, data);
  });
});

connectDB()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
