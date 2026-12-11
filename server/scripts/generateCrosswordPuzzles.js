import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputPath = path.join(__dirname, "../data/crossword/puzzles.json");

const puzzles = JSON.parse(fs.readFileSync(inputPath, "utf-8"));

const getEntryCells = (entry) => {
  return [...entry.answer].map((letter, index) => ({
    row: entry.row + (entry.direction.toUpperCase() === "DOWN" ? index : 0),
    column:
      entry.column + (entry.direction.toUpperCase() === "ACROSS" ? index : 0),
    letter,
  }));
};

const validateCrossings = (entries, puzzleNumber) => {
  const occupiedCells = new Map();

  entries.forEach((entry) => {
    getEntryCells(entry).forEach((cell) => {
      const key = `${cell.row},${cell.column}`;
      const existing = occupiedCells.get(key);

      if (existing && existing.letter !== cell.letter) {
        console.error("Crossing conflict", {
          puzzleNumber,
          cell: key,
          firstEntry: existing,
          secondEntry: {
            clue: entry.clue,
            answer: entry.answer,
            letter: cell.letter,
          },
        });
      } else if (!existing) {
        occupiedCells.set(key, {
          clue: entry.clue,
          answer: entry.answer,
          letter: cell.letter,
        });
      }
    });
  });
};

const getCrossingLetters = (entry, entries) => {
  const otherCells = entries
    .filter((other) => other !== entry)
    .flatMap(getEntryCells);

  return getEntryCells(entry)
    .map((cell, index) => {
      const crossing = otherCells.find(
        (other) => other.row === cell.row && other.column === cell.column,
      );

      return crossing ? { index, letter: cell.letter } : null;
    })
    .filter(Boolean);
};

const firstPuzzle = puzzles[0];

puzzles.forEach((puzzle) => {
  validateCrossings(puzzle.entries, puzzles.puzzleNumber);
});

firstPuzzle.entries.forEach((entry) => {
  const crossings = getCrossingLetters(entry, firstPuzzle.entries);

  console.log({
    clue: entry.clue,
    answer: entry.answer,
    fixedLetters: crossings,
  });
});
