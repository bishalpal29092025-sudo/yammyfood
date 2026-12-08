
import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware, getAuth } from "@clerk/express";

import { pool } from "./config/database.js";
import {
  syncCurrentUser,
  getCurrentUser,
  updateCurrentUser,
} from "./controllers/user.controller.js";

const app = express();
const PORT = Number(process.env.PORT) || 5001;

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

// Clerk authentication middleware
app.use(clerkMiddleware());

// Parse JSON request bodies
app.use(express.json());

// Public health-check endpoint
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "YammyFood API is running",
    environment: process.env.NODE_ENV,
  });
});

// Protected authentication endpoint
app.get("/api/auth/me", (req, res) => {
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Authentication successful",
    userId,
  });
});

// Database health-check endpoint
app.get("/api/health/database", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW() AS current_time, version() AS database_version",
    );

    res.status(200).json({
      success: true,
      message: "Neon PostgreSQL connected successfully",
      database: result.rows[0],
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// User profile endpoints
app.get("/api/users/me", syncCurrentUser);
app.get("/api/users/me/profile", getCurrentUser);
app.put("/api/users/me", updateCurrentUser);

// Start server
app.listen(PORT, () => {
  console.log(`🍔 YammyFood API running at http://localhost:${PORT}`);
});
