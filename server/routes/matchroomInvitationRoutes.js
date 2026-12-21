import express from "express";
import {
  sendMatchroomInvitation,
  getMyMatchroomInvitations,
  getSentMatchroomInvitations,
  respondToMatchroomInvitation,
} from "../controllers/matchroomInvitationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:roomCode", protect, sendMatchroomInvitation);
router.get("/", protect, getMyMatchroomInvitations);
router.get("/sent", protect, getSentMatchroomInvitations);
router.patch("/:invitationId/respond", protect, respondToMatchroomInvitation);

export default router;