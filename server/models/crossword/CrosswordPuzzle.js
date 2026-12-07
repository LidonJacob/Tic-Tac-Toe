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
    validate: {
      validator: function () {
        if (this.puzzleNumber <= 20) return this.difficulty === "EASY";
        if (this.puzzleNumber <= 60) return this.difficulty === "MEDIUM";
        return this.difficulty === "HARD";
      },
      message: "puzzle difficulty does not match its number",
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

const CrosswordPuzzle = mongoose.model(
  "crosswordPuzzle",
  crosswordPuzzleSchema,
);

export default CrosswordPuzzle;
