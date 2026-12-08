import CrosswordPuzzle from "../../models/crossword/CrosswordPuzzle.js";
import CrosswordProgress from "../../models/crossword/CrosswordProgress.js";
import CrosswordPurchase from "../../models/crossword/CrosswordPurchase.js";
import AppError from "../../error/AppError.js";

export const getCrosswordPuzzle = async (req, res) => {
  const userId = req.user._id;

  let progress = await CrosswordProgress.findOne({ user: userId });

  if (!progress) {
    progress = await CrosswordProgress.create({ user: userId });
  }

  if (progress.currentPuzzle > 20) {
    const purchase = await CrosswordPurchase.findOne({
      user: userId,
      status: "success",
    });

    if (!purchase) {
      throw new AppError("Crossword Premium is required", 403);
    }
  }

  const puzzle = await CrosswordPuzzle.findOne({
    puzzleNumber: progress.currentPuzzle,
  }).select("-entries.answer");

  if (!puzzle) {
    throw new AppError("crossword puzzle not found", 404);
  }

  res.status(200).json({
    puzzle,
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
    throw new AppError("Crosword entry not found", 404);
  }

  const isCorrect = entry.answer === answer.trim().toUpperCase();

  return res.status(200).json({
    correct: isCorrect,
    message: isCorrect ? "Correct answer!" : "Incorrect answer.Try again.",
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
};
