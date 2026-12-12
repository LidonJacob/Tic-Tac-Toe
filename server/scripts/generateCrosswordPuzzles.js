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

let totalEntries = 0;
let totalConflicts = 0;
let totalPuzzles = 0;

const validateCrossings = (entries, puzzleNumber) => {
  totalPuzzles++;

  totalEntries += entries.length;
  const occupiedCells = new Map();

  entries.forEach((entry) => {
    getEntryCells(entry).forEach((cell) => {
      const key = `${cell.row},${cell.column}`;
      const existing = occupiedCells.get(key);

      if (existing && existing.letter !== cell.letter) {
        totalConflicts++;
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

const findDuplicateAnswers = (puzzles) => {
  const answerMap = new Map();

  puzzles.forEach((puzzle) => {
    puzzle.entries.forEach((entry) => {
      const answer = entry.answer.trim().toUpperCase();

      if (!answerMap.has(answer)) {
        answerMap.set(answer, []);
      }

      answerMap.get(answer).push({
        puzzleNumber: puzzle.puzzleNumber,
        clue: entry.clue,
      });
    });
  });

  return [...answerMap.entries()].filter(
    ([, occurences]) => occurences.length > 1,
  );
};

const findDuplicateClues = (puzzles) => {
  const clueMap = new Map();

  puzzles.forEach((puzzle) => {
    puzzle.entries.forEach((entry) => {
      const clue = entry.clue.trim().toLowerCase().replace(/\s+/g, " ");
      if (!clueMap.has(clue)) {
        clueMap.set(clue, []);
      }

      clueMap.get(clue).push({
        puzzleNumber: puzzle.puzzleNumber,
        answer: entry.answer,
      });
    });
  });

  return [...clueMap.entries()].filter(
    ([, occurrences]) => occurrences.length > 1,
  );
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

const getFixedLetterPattern = (entry, entries) => {
  const pattern = Array(entry.answer.length).fill("_");

  getCrossingLetters(entry, entries).forEach(({ index, letter }) => {
    pattern[index] = letter;
  });
  return pattern.join("");
};

const getDuplicateAnswerPatterns = (duplicateAnswers, puzzles) => {
  return duplicateAnswers.flatMap(([answer]) =>
    puzzles.flatMap((puzzle) =>
      puzzle.entries
        .filter((entry) => entry.answer.trim().toUpperCase() === answer)
        .map((entry) => ({
          answer,
          puzzleNumber: puzzle.puzzleNumber,
          clue: entry.clue,
          pattern: getFixedLetterPattern(entry, puzzle.entries),
        })),
    ),
  );
};

const firstPuzzle = puzzles[0];

puzzles.forEach((puzzle) => {
  validateCrossings(puzzle.entries, puzzle.puzzleNumber);
});

console.log("\nvalidation Summary:");
console.log("puzzles Checked:", totalPuzzles);
console.log("Entries checked:", totalEntries);
console.log("crossing conflicts:", totalConflicts);

const duplicateAnswers = findDuplicateAnswers(puzzles);
console.log("\nDuplicate Answers:");

duplicateAnswers.forEach(([answer, occurences]) => {
  console.log({
    answer,
    occurences,
  });
});

const duplicateAnswerPatterns = getDuplicateAnswerPatterns(
  duplicateAnswers,
  puzzles,
);

console.log("\nDuplicate answer patterns:");

duplicateAnswerPatterns.forEach((item) => {
  console.log(item);
});

const duplicateClues = findDuplicateClues(puzzles);
console.log("\nDuplicate clue groups:", duplicateClues.length);

const repeatedClueEntries = duplicateClues.reduce(
  (total, [, occurrences]) => total + occurrences.length - 1,
  0,
);

const affectedPuzzles = new Set(
  duplicateClues.flatMap(([, occurrences]) =>
    occurrences.map(({ puzzleNumber }) => puzzleNumber),
  ),
);

console.log("Puzzles affected:", affectedPuzzles.size);

const maxClueOccurrences = duplicateClues.length
  ? Math.max(...duplicateClues.map(([, occurences]) => occurences.length))
  : 0;

console.log("Maximum occurrences of one clue:", maxClueOccurrences);

console.log("Entries in duplicate clue groups:", repeatedClueEntries);

console.log("\nDuplicate Clues:");

duplicateClues.forEach(([clue, occurrences]) => {
  console.log({
    clue,
    occurrences,
  });
});

firstPuzzle.entries.forEach((entry) => {
  const crossings = getCrossingLetters(entry, firstPuzzle.entries);

  console.log({
    clue: entry.clue,
    answer: entry.answer,
    fixedLetters: crossings,
  });
});
