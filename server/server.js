import "dotenv/config";
import express from "express";
import cors from "cors";

import db, { initializeDatabase } from "./config/db.js";
import authRouters from "./routers/authRouters.js";
import portfolioRouters from "./routers/portfolioRouters.js";

const app = express();

const allowedOrigins = new Set([
  "https://haymanot-ebabu.vercel.app",
  "http://localhost:5173",
  "http://localhost:5174",

  ...(process.env.CLIENT_URLS || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean),
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      console.error("CORS blocked origin:", origin);
      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: "10mb" }));

app.use("/api/auth", authRouters);
app.use("/api/portfolio", portfolioRouters);

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    return res.status(200).json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error("HEALTH CHECK ERROR:", error.message);

    return res.status(503).json({
      status: "error",
      database: "disconnected",
    });
  }
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET must contain at least 32 characters.");
    }

    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("MySQL database connected");
    });
  } catch (error) {
    console.error("SERVER STARTUP FAILED:", error.message);
    process.exit(1);
  }
};

startServer();
