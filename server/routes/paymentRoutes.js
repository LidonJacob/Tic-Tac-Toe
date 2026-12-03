import {Router} from "express";
import {protect} from "../middleware/authMiddleware.js";
import { initializeUltimatePayment, verifyUltimatePayment } from "../controllers/paymentController.js";


const router = Router();

router.post('/ultimate/initialize', protect, initializeUltimatePayment);
router.post('/ultimate/verify', protect, verifyUltimatePayment);

export default router;

