import mongoose from "mongoose";

const crosswordPuzzleSchema = new mongoose.Schema(
  {
    puzzleNumber: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      max: 100,
    },
    difficulty: {
      type: String,
      required: true,
      enum: ["EASY", "MEDIUM", "HARD"],
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    grid: {
      type: [[String]],
      required: true,
    },
    entries: [
      {
        direction: {
          type: String,
          enum: ["ACROSS", "DOWN"],
          required: true,
        },
        clue: {
          type: String,
          required: true,
          trim: true,
        },
        answer: {
          type: String,
          required: true,
          uppercase: true,
          trim: true,
        },
        row: {
          type: Number,
          required: true,
        },
        column: {
          type: Number,
          required: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);
crosswordPuzzleSchema.pre("validate", function () {
  if (this.puzzleNumber <= 20 && this.difficulty !== "EASY") {
    this.invalidate("difficulty", "puzzles 1-20 must be EASY.");
  } else if (this.puzzleNumber <= 60 && this.difficulty !== "MEDIUM") {
    this.invalidate("difficulty", "puzzles 21-60 must be MEDIUM");
  } else if (this.difficulty !== "HARD") {
    this.invalidate("difficulty", "puzzles 61-100 must be HARD.");
  }
});

const CrosswordPuzzle = mongoose.model(
  "CrosswordPuzzle",
  crosswordPuzzleSchema,
);

export default CrosswordPuzzle;
