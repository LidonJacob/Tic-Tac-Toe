import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequests,
  getFriends,
  declineFriendRequest,
  removeFriend,
  getSentFriendRequests,
  cancelFriendRequest,
} from "../controllers/friendshipController.js";
import { getFriendHeadToHeadStats } from "../controllers/friendshipStatsController.js";

const router = Router();

router.get("/search", protect, searchUsers);
router.post("/requests", protect, sendFriendRequest);
router.get("/requests", protect, getFriendRequests);
router.get("/requests/sent", protect, getSentFriendRequests);
router.patch("/requests/:friendshipId/accept", protect, acceptFriendRequest);
router.delete("/requests/:friendshipId/decline", protect, declineFriendRequest);
router.get("/", protect, getFriends);
router.delete("/:friendshipId", protect, removeFriend);
router.get("/:friendId/stats", protect, getFriendHeadToHeadStats);
router.delete("/requests/:friendshipId/cancel", protect, cancelFriendRequest);

export default router;
