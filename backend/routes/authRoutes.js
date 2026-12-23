import express from "express";
import { registerUser, loginUser, forgotPassword, resetPassword, testEmail, getUser } from "../controllers/authControllers.js";
import protect from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/test-email", testEmail);
// router.post("/change-password", protect, changePassword);


// ✅ FIXED: add this route
router.get("/users", getUser);

export default router;