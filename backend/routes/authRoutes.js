import express from "express";
import { registerUser, loginUser, changePassword, forgotPassword, resetPassword, testEmail, getUser } from "../controllers/authControllers.js";
import protect from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.patch("/change-password", protect, changePassword);
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password/:token", resetPassword);
router.get("/test-email", testEmail);



// ✅ FIXED: add this route
router.get("/users", getUser);

export default router;