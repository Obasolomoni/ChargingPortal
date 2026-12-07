import express from "express";
import { getDashboardStats, getchargingStats } from "../controllers/analysisController.js";

import protect from "../middleware/authMiddleware.js";
import authAdmin from "../middleware/adminMiddleware.js";


const router = express.Router();
router.get("/stats", protect, authAdmin, getDashboardStats);
router.get("/chargeStats", protect, authAdmin, getchargingStats);

export default router;