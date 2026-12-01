import express from "express";
import { getUltimateGameHistory } from "../../controllers/ultimateTicTacToe/ultimateGameHistoryController.js";
import { protect } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getUltimateGameHistory);

export default router;
