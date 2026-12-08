import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  initializeUltimatePayment,
  verifyUltimatePayment,
  initializeCrosswordPayment,
  verifyCrosswordPayment,
  handlePaystackWebhook,
} from "../controllers/paymentController.js";

const router = Router();

router.post("/ultimate/initialize", protect, initializeUltimatePayment);
router.post("/ultimate/verify", protect, verifyUltimatePayment);
router.post("/crossword/initialize", protect, initializeCrosswordPayment);
router.post("/crossword/verify", protect, verifyCrosswordPayment);
router.post("/webhook", handlePaystackWebhook);

export default router;
