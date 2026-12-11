import mongoose from "mongoose";

const crosswordCompletedPuzzleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    puzzleNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    answers: [
      {
        direction: {
          type: String,
          enum: ["ACROSS", "DOWN"],
          required: true,
        },
        row: {
          type: Number,
          required: true,
        },
        column: {
          type: Number,
          required: true,
        },
        answer: {
          type: String,
          required: true,
        },
      },
    ],
  },
  { timestamps: true },
);

crosswordCompletedPuzzleSchema.index(
  { user: 1, puzzleNumber: 1 },
  { unique: true },
);

const CrosswordCompletedPuzzle = mongoose.model(
  "CrosswordCompletedPuzzle",
  crosswordCompletedPuzzleSchema,
);

export default CrosswordCompletedPuzzle;
