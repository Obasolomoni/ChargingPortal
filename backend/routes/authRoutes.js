import express from "express";
import { registerUser, loginUser, forgotPassword, testEmail, getUser } from "../controllers/authControllers.js";
import protect from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.get("/test-email", testEmail);
// router.post("/change-password", protect, changePassword);


// ✅ FIXED: add this route
router.get("/users", getUser);

export default router;