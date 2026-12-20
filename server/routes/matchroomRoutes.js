import express from "express";
import {
  createMatchroom,
  getMyMatchrooms,
  getMatchroom,
  joinMatchroom,
  leaveMatchroom,
} from "../controllers/matchroomControllers.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createMatchroom);
router.get("/my", protect, getMyMatchrooms);
router.get("/:roomId", protect, getMatchroom);
router.post("/join", protect, joinMatchroom);
router.delete("/:roomId/leave", protect, leaveMatchroom);

export default router;
