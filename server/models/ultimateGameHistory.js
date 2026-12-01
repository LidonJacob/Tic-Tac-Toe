import mongoose from "mongoose";

const ultimateGameHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    gameId: {
      type: String,
      required: true,
    },

    gameMode: {
      type: String,
      enum: ["local", "ai", "online"],
      required: true,
    },

    aiDifficulty: {
      type: String,
      enum: ["easy", "medium", "hard", null],
      default: null,
    },

    playerSymbol: {
      type: String,
      enum: ["X", "O"],
      required: true,
    },

    board: {
      type: [[String]],
      required: true,
    },

    miniBoardWinners: {
      type: [String],
      default: () => Array(9).fill(null),
    },

    winner: {
      type: String,
      enum: ["X", "O", null],
      default: null,
    },

    isDraw: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

ultimateGameHistorySchema.index({ user: 1, gameId: 1 }, { unique: true });

const UltimateGameHistory = mongoose.model(
  "UltimateGameHistory",
  ultimateGameHistorySchema,
);

export default UltimateGameHistory;
