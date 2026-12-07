import express from "express";
import { registerUser, loginUser, getUser } from "../controllers/authControllers.js";
import protect from "../controllers/authMiddleware.js"

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);


// ✅ FIXED: add this route
router.get("/users", getUser);

export default router;