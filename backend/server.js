import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import chargeRoutes from "./routes/chargeRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import analysisRoutes from "./routes/analysisRoutes.js"
import connectDB from "./models/db.js";

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 2000;

// CORS FIX
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://charging-portal.vercel.app",
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/dashboard", analysisRoutes);
app.use("/api/charge", chargeRoutes);
app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on PORT ${PORT}`);
});
