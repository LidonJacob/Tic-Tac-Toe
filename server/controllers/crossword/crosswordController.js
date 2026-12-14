import CrosswordPuzzle from "../../models/crossword/CrosswordPuzzle.js";
import CrosswordProgress from "../../models/crossword/CrosswordProgress.js";
import CrosswordPurchase from "../../models/crossword/CrosswordPurchase.js";
import CrosswordCompletedPuzzle from "../../models/crossword/crosswordCompletedPuzzle.js";
import AppError from "../../error/AppError.js";

export const getCrosswordJourney = async (req, res) => {
  const userId = req.user._id;

  let progress = await CrosswordProgress.findOne({ user: userId });

  if (!progress) {
    progress = await CrosswordProgress.create({ user: userId });
  }

  const [puzzles, purchase] = await Promise.all([
    CrosswordPuzzle.find()
      .select("puzzleNumber difficulty -_id")
      .sort({ puzzleNumber: 1 }),

    CrosswordPurchase.findOne({
      user: userId,
      status: "success",
    }),
  ]);

  res.status(200).json({
    puzzles,
    progress,
    hasPremiumAccess: Boolean(purchase),
  });
};

export const getCrosswordPuzzle = async (req, res) => {
  const userId = req.user._id;
  const { puzzleNumber } = req.query;

  let progress = await CrosswordProgress.findOne({ user: userId });

  if (!progress) {
    progress = await CrosswordProgress.create({ user: userId });
  }

  const selectedPuzzle =
    puzzleNumber === undefined ? progress.currentPuzzle : Number(puzzleNumber);

  if (
    (puzzleNumber !== undefined && typeof puzzleNumber !== "string") ||
    !Number.isInteger(selectedPuzzle) ||
    selectedPuzzle < 1 ||
    selectedPuzzle > 100
  ) {
    throw new AppError("Invalid crossword puzzle number", 400);
  }

  if (selectedPuzzle > progress.currentPuzzle) {
    throw new AppError("Complete previous puzzles first", 403);
  }

  if (selectedPuzzle > 20) {
    const purchase = await CrosswordPurchase.findOne({
      user: userId,
      status: "success",
    });

    if (!purchase) {
      throw new AppError("Crossword Premium is required", 403);
    }
  }

  const puzzle = await CrosswordPuzzle.findOne({
    puzzleNumber: selectedPuzzle,
  });

  if (!puzzle) {
    throw new AppError("crossword puzzle not found", 404);
  }

  const playableGrid = puzzle.grid.map((row) =>
    row.map((cell) => Boolean(cell)),
  );

  const playableEntries = puzzle.entries.map((entry) => ({
    direction: entry.direction,
    clue: entry.clue,
    row: entry.row,
    column: entry.column,
    length: entry.answer.length,
  }));

  res.status(200).json({
    puzzle: {
      puzzleNumber: puzzle.puzzleNumber,
      title: puzzle.title,
      topic: puzzle.topic,
      difficulty: puzzle.difficulty,
      grid: playableGrid,
      entries: playableEntries,
    },
    progress,
  });
};

export const checkCrosswordWord = async (req, res) => {
  const { puzzleNumber, direction, row, column, answer } = req.body;

  if (
    !Number.isInteger(puzzleNumber) ||
    puzzleNumber < 1 ||
    puzzleNumber > 100 ||
    !["ACROSS", "DOWN"].includes(direction) ||
    !Number.isInteger(row) ||
    !Number.isInteger(column) ||
    typeof answer !== "string" ||
    !answer.trim()
  ) {
    throw new AppError("Invalid crossword answer submission", 400);
  }

  const progress = await CrosswordProgress.findOne({
    user: req.user._id,
  });

  if (!progress || puzzleNumber > progress.currentPuzzle) {
    throw new AppError("Complete previous puzzles first", 403);
  }

  if (puzzleNumber > 20) {
    const purchase = await CrosswordPurchase.findOne({
      user: req.user._id,
      status: "success",
    });
    if (!purchase) {
      throw new AppError("Crossword Premium is required", 403);
    }
  }

  const puzzle = await CrosswordPuzzle.findOne({
    puzzleNumber,
  });

  if (!puzzle) {
    throw new AppError("Crossword puzzle not found", 404);
  }

  const entry = puzzle.entries.find(
    (item) =>
      item.direction === direction &&
      item.row === row &&
      item.column === column,
  );

  if (!entry) {
    throw new AppError("Crossword entry not found", 404);
  }

  const isCorrect = entry.answer === answer.trim().toUpperCase();

  return res.status(200).json({
    correct: isCorrect,
    message: isCorrect ? "Correct answer!" : "Incorrect answer.Try again.",
  });
};

export const getCrosswordHint = async (req, res) => {
  const { puzzleNumber, letters = {} } = req.body;

  if (
    !Number.isInteger(puzzleNumber) ||
    puzzleNumber < 1 ||
    puzzleNumber > 100 ||
    !letters ||
    typeof letters !== "object" ||
    Array.isArray(letters)
  ) {
    throw new AppError("Invalid hint request", 400);
  }

  const progress = await CrosswordProgress.findOne({
    user: req.user._id,
  });

  if (!progress || puzzleNumber > progress.currentPuzzle) {
    throw new AppError("Complete previous puzzles first", 403);
  }

  if (puzzleNumber > 20) {
    const purchase = await CrosswordPurchase.findOne({
      user: req.user._id,
      status: "success",
    });

    if (!purchase) {
      throw new AppError("Crossword premium is required", 403);
    }
  }

  const puzzle = await CrosswordPuzzle.findOne({ puzzleNumber });

  if (!puzzle) {
    throw new AppError("Crossword puzzle not found", 404);
  }

  let usage = progress.hintUsage.find(
    (item) => item.puzzleNumber === puzzleNumber,
  );

  if (usage?.revealedCells.length >= 4) {
    throw new AppError("You have used all 4 hints for this puzzle", 400);
  }

  const availableCells = [];

  puzzle.entries.forEach((entry) => {
    Array.from(entry.answer).forEach((letter, index) => {
      const row = entry.direction === "DOWN" ? entry.row + index : entry.row;
      const column =
        entry.direction === "ACROSS" ? entry.column + index : entry.column;

      const cellKey = `${row}-${column}`;

      if (usage?.revealedCells.includes(cellKey) || Boolean(letters[cellKey])) {
        return;
      }

      availableCells.push({ row, column, letter, cellKey });
    });
  });

  const uniqueCells = [
    ...new Map(availableCells.map((cell) => [cell.cellKey, cell])).values(),
  ];

  if (uniqueCells.length === 0) {
    throw new AppError("No more letters available for hints", 400);
  }

  const selectedCell =
    uniqueCells[Math.floor(Math.random() * uniqueCells.length)];

  if (!usage) {
    progress.hintUsage.push({
      puzzleNumber,
      revealedCells: [selectedCell.cellKey],
    });
  } else {
    usage.revealedCells.push(selectedCell.cellKey);
  }

  await progress.save();

  return res.status(200).json({
    row: selectedCell.row,
    column: selectedCell.column,
    letter: selectedCell.letter,
    hintsUsed: usage ? usage.revealedCells.length : 1,
    hintsRemaining: 4 - (usage ? usage.revealedCells.length : 1),
  });
};

export const submitCrosswordPuzzle = async (req, res) => {
  const { puzzleNumber, answers } = req.body;
  if (
    !Number.isInteger(puzzleNumber) ||
    puzzleNumber < 1 ||
    puzzleNumber > 100 ||
    !Array.isArray(answers) ||
    answers.length === 0
  ) {
    throw new AppError("Invalid crossword submission", 400);
  }

  const progress = await CrosswordProgress.findOne({
    user: req.user._id,
  });

  if (!progress || puzzleNumber > progress.currentPuzzle) {
    throw new AppError("Complete previous puzzles first", 403);
  }

  if (puzzleNumber > 20) {
    const purchase = await CrosswordPurchase.findOne({
      user: req.user._id,
      status: "success",
    });

    if (!purchase) {
      throw new AppError("Crossword Premium is required", 403);
    }
  }

  const puzzle = await CrosswordPuzzle.findOne({
    puzzleNumber,
  });
  if (!puzzle) {
    throw new AppError("Crossword puzzle not found", 404);
  }

  if (answers.length !== puzzle.entries.length) {
    throw new AppError("Please complete every word before submitting", 400);
  }

  const submittedEntries = new Set();

  for (const answer of answers) {
    if (
      !answer ||
      !["ACROSS", "DOWN"].includes(answer.direction) ||
      !Number.isInteger(answer.row) ||
      !Number.isInteger(answer.column) ||
      typeof answer.answer !== "string" ||
      !answer.answer.trim()
    ) {
      throw new AppError("Invalid crossword entry data", 400);
    }

    const entryKey = `${answer.direction}-${answer.row}-${answer.column}`;

    if (submittedEntries.has(entryKey)) {
      throw new AppError("Duplicate crossword entry submitted", 400);
    }
    submittedEntries.add(entryKey);
  }

  for (const answer of answers) {
    const entryExists = puzzle.entries.some(
      (entry) =>
        entry.direction === answer.direction &&
        entry.row === answer.row &&
        entry.column === answer.column,
    );
    if (!entryExists) {
      throw new AppError("Invalid crossword entry submitted", 400);
    }
  }

  const incorrectEntries = [];

  for (const answer of answers) {
    const puzzleEntry = puzzle.entries.find(
      (entry) =>
        entry.direction === answer.direction &&
        entry.row === answer.row &&
        entry.column === answer.column,
    );

    if (puzzleEntry.answer !== answer.answer.trim().toUpperCase()) {
      incorrectEntries.push({
        direction: answer.direction,
        row: answer.row,
        column: answer.column,
      });
    }
  }

  if (incorrectEntries.length > 0) {
    return res.status(200).json({
      completed: false,
      incorrectEntries,
      message: "Some answers are incorrect. Please try again.",
    });
  }

  await CrosswordCompletedPuzzle.updateOne(
    {
      user: req.user._id,
      puzzleNumber,
    },
    {
      $setOnInsert: { answers },
    },
    {
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!progress.completedPuzzles.includes(puzzleNumber)) {
    progress.completedPuzzles.push(puzzleNumber);
  }

  if (puzzleNumber === progress.currentPuzzle && puzzleNumber < 100) {
    progress.currentPuzzle += 1;
  }

  await progress.save();

  return res.status(200).json({
    completed: true,
    message: "puzzle completed successfully!",
    progress,
  });
};

export const getCompletedCrosswordHistory = async (req, res) => {
  const history = await CrosswordCompletedPuzzle.find({
    user: req.user._id,
  })
    .select("puzzleNumber createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const puzzles = await CrosswordPuzzle.find({
    puzzleNumber: {
      $in: history.map((item) => item.puzzleNumber),
    },
  })
    .select("puzzleNumber topic difficulty -_id")
    .lean();

  const puzzleMetadata = new Map(
    puzzles.map((puzzle) => [puzzle.puzzleNumber, puzzle]),
  );

  const enrichedHistory = history.map((item) => ({
    ...item,
    ...(puzzleMetadata.get(item.puzzleNumber) || {}),
  }));

  res.status(200).json({
    history: enrichedHistory,
  });
};
