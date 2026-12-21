import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import healthRoute from "./routes/healthRoute.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import ultimateGameHistoryRoutes from "./routes/ultimateTicTacToe/ultimateGameHistoryRoutes.js";
import crosswordRoutes from "./routes/crossword/crosswordRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import friendshipRoutes from "./routes/friendShipRoutes.js";
import matchroomRoutes from "./routes/matchroomRoutes.js";
import matchroomInvitationRoutes from "./routes/matchroomInvitationRoutes.js";
import { apiLimiter } from "./middleware/rateLimitMiddleware.js";
import { csrfProtection } from "./middleware/csrfMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();
app.set("trust proxy", 1);
app.use(
  cors({
    origin: [process.env.CLIENT_URL, "http://localhost:5173"].filter(Boolean),
    credentials: true,
  }),
);
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = Buffer.from(buf);
    },
  }),
);
app.use(cookieParser());
app.use(csrfProtection);
app.use("/api", apiLimiter);

app.use("/api", healthRoute);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/friends", friendshipRoutes);
app.use("/api/matchrooms", matchroomRoutes);
app.use("/api/matchroom-invitations", matchroomInvitationRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/ultimate-game-history", ultimateGameHistoryRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/crossword", crosswordRoutes);

app.use(errorMiddleware);
export default app;
