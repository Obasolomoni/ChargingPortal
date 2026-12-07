import express from "express";
import { registerUser, loginUser, getUser } from "../controllers/authControllers.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);


// ✅ FIXED: add this route
router.get("/users", getUser);

export default router;