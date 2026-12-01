import express from "express";
import {
  getUltimateGameHistory,
  saveUltimateGameHistory,
} from "../../controllers/ultimateTicTacToe/ultimateGameHistoryController.js";
import { protect } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getUltimateGameHistory);
router.post("/", protect, saveUltimateGameHistory);

export default router;
