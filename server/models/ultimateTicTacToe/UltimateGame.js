import mongoose from "mongoose";

const ultimateGameSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
    },
    players: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        symbol: {
          type: String,
          enum: ["X", "O"],
          required: true,
        },
      },
    ],
    board: {
      type: [[String]],
      required: true,
    },
    miniBoardWinners: {
      type: [String],
      default: () => Array(9).fill(null),
    },
    nextMiniBoard: {
      type: Number,
      default: null,
      min: 0,
      max: 8,
    },
    currentPlayer: {
      type: String,
      enum: ["X", "O"],
      default: "X",
    },
    status: {
      type: String,
      enum: ["active", "finished"],
      default: "active",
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

ultimateGameSchema.index({ "players.user": 1, status: 1 });

const UltimateGame = mongoose.models.UltimateGame || mongoose.model("UltimateGame", ultimateGameSchema);

export default UltimateGame;