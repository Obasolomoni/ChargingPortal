import express from "express";
import { registerUser, loginUser, changePassword, getUser } from "../controllers/authControllers.js";
import protect from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/change-password", protect, changePassword);


// ✅ FIXED: add this route
router.get("/users", getUser);

export default router;