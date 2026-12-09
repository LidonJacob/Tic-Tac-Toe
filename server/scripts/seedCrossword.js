import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import connectDB from "../config/db.js";
import CrosswordPuzzle from "../models/crossword/CrosswordPuzzle.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const puzzlesFilePath = path.join(__dirname, "../data/crossword/puzzles.json");

const loadPuzzles = async () => {
  const fileContent = await readFile(puzzlesFilePath, "utf-8");
  return JSON.parse(fileContent);
};

const createEmptyGrid = () =>
  Array.from({ length: 15 }, () => Array(15).fill(""));

const placeEntry = (grid, entry) => {
  const { direction, answer, row, column } = entry;

  for (let i = 0; i < answer.length; i++) {
    const currentRow = row + (direction === "DOWN" ? i : 0);
    const currentColumn = column + (direction === "ACROSS" ? i : 0);

    if (
      currentRow < 0 ||
      currentRow >= 15 ||
      currentColumn < 0 ||
      currentColumn >= 15
    ) {
      throw new Error(`Puzzle entry ${answer} extends outside the grid`);
    }

    const letter = answer[i].toUpperCase();
    const existingLetter = grid[currentRow][currentColumn];

    if (existingLetter && existingLetter !== letter) {
      throw new Error(
        `Letter conflict in "${answer}" at row ${currentRow}, column ${currentColumn}`,
      );
    }

    grid[currentRow][currentColumn] = letter;
  }
};

const normalizeDifficulty = (difficulty) => difficulty.toUpperCase();

const normalizeDirection = (direction) => {
  const normalized = direction.toUpperCase();

  if (!["ACROSS", "DOWN"].includes(normalized)) {
    throw new Error(`Invalid crossword direction: ${direction}`);
  }
  return normalized;
};

const normalizeEntry = (entry) => ({
  ...entry,
  direction: normalizeDirection(entry.direction),
  answer: entry.answer.toUpperCase(),
});

const buildGrid = (entries) => {
  const grid = createEmptyGrid();

  entries.forEach((entry) => placeEntry(grid, entry));

  return grid;
};

const transformPuzzle = (puzzle) => {
  const entries = puzzle.entries.map(normalizeEntry);

  return {
    puzzleNumber: puzzle.puzzleNumber,
    title: puzzle.title,
    topic: puzzle.topic,
    difficulty: normalizeDifficulty(puzzle.difficulty),
    grid: buildGrid(entries),
    entries,
  };
};

const validatePuzzleNumbers = (puzzles) => {
  if (puzzles.length !== 100) {
    throw new Error(`Expected 100 puzzles, found ${puzzles.length}.`);
  }

  const numbers = new Set(puzzles.map((puzzle) => puzzle.puzzleNumber));

  if (numbers.size !== 100) {
    throw new Error("Duplicate puzzle numbers detected.");
  }

  for (let number = 1; number <= 100; number++) {
    if (!numbers.has(number)) {
      throw new Error(`puzzle number ${number} is missing`);
    }
  }
};

const validatePuzzleDifficulties = (puzzles) => {
  puzzles.forEach((puzzle) => {
    const expectedDifficulty =
      puzzle.puzzleNumber <= 20
        ? "EASY"
        : puzzle.puzzleNumber <= 60
          ? "MEDIUM"
          : "HARD";

    if (normalizeDifficulty(puzzle.difficulty) !== expectedDifficulty) {
      throw new Error(
        `puzzle ${puzzle.puzzleNumber} must be ${expectedDifficulty}`,
      );
    }
  });
};

const validateEntryCoordinates = (puzzles) => {
  puzzles.forEach((puzzle) => {
    puzzle.entries.forEach((entry) => {
      if (
        !Number.isInteger(entry.row) ||
        !Number.isInteger(entry.column) ||
        entry.row < 0 ||
        entry.column < 0
      ) {
        throw new Error(`Invalid coordinates in puzzle ${puzzle.puzzleNumber}`);
      }
    });
  });
};

const validateEntryAnswers = (puzzles) => {
  puzzles.forEach((puzzle) => {
    puzzle.entries.forEach((entry) => {
      if (typeof entry.answer !== "string" || !entry.answer.trim()) {
        throw new Error(
          `Missing or invalid answer in puzzle ${puzzle.puzzleNumber}`,
        );
      }
    });
  });
};

const validateEntryClues = (puzzles) => {
  puzzles.forEach((puzzle) => {
    puzzle.entries.forEach((entry) => {
      if (typeof entry.clue !== "string" || !entry.clue.trim()) {
        throw new Error(`Missing clue in puzzle ${puzzle.puzzleNumber}.`);
      }
    });
  });
};
const validatePuzzleEntries = (puzzles) => {
  puzzles.forEach((puzzle) => {
    if (!Array.isArray(puzzle.entries) || puzzle.entries.length === 0) {
      throw new Error(`Puzzle ${puzzle.puzzleNumber} has no entries.`);
    }
  });
};

const validatePuzzles = (puzzles) => {
  validatePuzzleNumbers(puzzles);
  validatePuzzleDifficulties(puzzles);
  validatePuzzleEntries(puzzles);
  validateEntryCoordinates(puzzles);
  validateEntryAnswers(puzzles);
  validateEntryClues(puzzles);

  return puzzles.map(transformPuzzle);
};

const seedPuzzles = async () => {
  const puzzles = await loadPuzzles();
  const transformedPuzzles = validatePuzzles(puzzles);

  await connectDB();

  const operations = transformedPuzzles.map((puzzle) => ({
    updateOne: {
      filter: { puzzleNumber: puzzle.puzzleNumber },
      update: { $set: puzzle },
      upsert: true,
    },
  }));

  const result = await CrosswordPuzzle.bulkWrite(operations);

  console.log("Crossword puzzles seedes successfully");
  console.log(`Inserted: ${result.upsertedCount}`);
  console.log(`updated: ${result.modifiedCount}`);
};

seedPuzzles()
  .catch((error) => {
    console.error(`Crossword seeding failed`, error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
