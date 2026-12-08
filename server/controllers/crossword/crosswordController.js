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
      throw new AppError("Crossword Premium is Required", 403);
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
