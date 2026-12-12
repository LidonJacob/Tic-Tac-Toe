import mongoose from "mongoose";

const crosswordProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    completedPuzzles: {
      type: [Number],
      default: [],
    },
    currentPuzzle: {
      type: Number,
      default: 1,
      min: 1,
      max: 100,
    },
    hintUsage: [
      {
        puzzleNumber: {
          type: Number,
          required: true,
        },
        revealedCells: {
          type: [String],
          default: [],
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

const CrosswordProgress = mongoose.model(
  "CrosswordProgress",
  crosswordProgressSchema,
);

export default CrosswordProgress;
