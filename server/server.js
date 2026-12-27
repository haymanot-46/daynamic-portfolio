import "dotenv/config";
import express from "express";
import cors from "cors";

import db, { initializeDatabase } from "./config/db.js";
import authRouters from "./routers/authRouters.js";
import portfolioRouters from "./routers/portfolioRouters.js";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://daynamic-portfolio-nfmy.vercel.app",
    ],
  })
);

app.use(express.json({ limit: "10mb" }));

app.use("/api/auth", authRouters);
app.use("/api/portfolio", portfolioRouters);

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.status(200).json({
      status: "ok",
      database: "connected",
      databaseName: process.env.MYSQL_DATABASE,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log("MySQL database connected");
    });
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    process.exit(1);
  }
};

startServer();
