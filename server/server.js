import "dotenv/config";
import { createServer } from "node:http";
import { Server } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.js";
import { socketAuth } from "./socket/socketAuth.js";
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
  const requireUltimateAccess = () => {
    if (socket.user?.hasUltimateAccess) return true;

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

  socket.on("find-ultimate-match", () => {
    if (!requireUltimateAccess()) return;
    handleUltimateMatchMaking(io, socket);
  });

  socket.on("leave-ultimate-game", () => {
    handleUltimatePlayerLeave(io, socket);
  });

  socket.on("rejoin-ultimate-game", () => {
    if (!requireUltimateAccess()) return;
    handleUltimateGameRejoin(io, socket);
  });

  socket.on("make-ultimate-move", (moveData) => {
    if (!requireUltimateAccess()) return;
    handleUltimateMove(io, socket, moveData);
  });

  socket.on("disconnect", () => {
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

  socket.on("request-ultimate-rematch", (data) => {
    if (!requireUltimateAccess()) return;
    if (!data || typeof data !== "object" || Array.isArray(data)) return;

    handleUltimateRematchRequest(io, socket, data.roomId);
  });

  socket.on("respond-ultimate-rematch", (data) => {
    if (!requireUltimateAccess()) return;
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
