import CrosswordPuzzle from "../../models/crossword/CrosswordPuzzle.js";
import CrosswordProgress from "../../models/crossword/CrosswordProgress.js";
import AppError from "../../error/AppError.js";

export const getCrosswordPuzzle = async (req, res) => {
  try {
  } catch (error) {
    console.error("Error fetching crossword puzzle:", error.message);

    return res.status(500).json({
      message: "server error while fetching crossword puzzle",
    });
  }
};
