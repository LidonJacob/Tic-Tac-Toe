import { Router } from "express";
import { protect } from "../../middleware/authMiddleware.js";
import {
  getCrosswordPuzzle,
  checkCrosswordWord,
  submitCrosswordPuzzle,
  getCrosswordHint,
  getCrosswordJourney,
  getCompletedCrosswordHistory,
} from "../../controllers/crossword/crosswordController.js";

const router = Router();

router.get("/journey", protect, getCrosswordJourney);
router.get("/", protect, getCrosswordPuzzle);
router.post("/check-word", protect, checkCrosswordWord);
router.post("/hint", protect, getCrosswordHint);
router.post("/submit", protect, submitCrosswordPuzzle);
router.get("/history", protect, getCompletedCrosswordHistory);

export default router;
