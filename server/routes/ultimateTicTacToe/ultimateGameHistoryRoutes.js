import express from "express";
import {
  getUltimateGameHistory,
  saveUltimateGameHistory,
} from "../../controllers/ultimateTicTacToe/ultimateGameHistoryController.js";
import { protect } from "../../middleware/authMiddleware.js";
import { requireUltimateAccess } from "../../middleware/ultimateAccessMiddleware.js";

const router = express.Router();

router.get("/", protect, requireUltimateAccess, getUltimateGameHistory);
router.post("/", protect, requireUltimateAccess, saveUltimateGameHistory);

export default router;
