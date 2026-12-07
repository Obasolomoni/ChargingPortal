import express from "express";
import { registerUser, loginUser, getUser } from "../controllers/authControllers.js";
import protect from "../middleware/authMiddleware.js";
import authAdmin from "../middleware/adminMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);


// ✅ FIXED: add this route
router.get("/users", getUser);

export default router;