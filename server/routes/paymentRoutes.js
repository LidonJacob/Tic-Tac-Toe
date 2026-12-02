import {Router} from "express";
import {protect} from "../middleware/authMiddleware.js";
import { initializeUltimatePayment } from "../controllers/paymentController.js";


const router = Router();

router.post('/ultimate/initialize', protect, initializeUltimatePayment);

export default router;

