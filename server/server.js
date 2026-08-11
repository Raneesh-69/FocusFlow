const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Create Express application
const app = express();

/* =========================================================
   MIDDLEWARE
========================================================= */

// CORSapp.use(
cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://focus-flow-two-mu.vercel.app",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

/* =========================================================
   ROOT ROUTE
========================================================= */

app.get("/", (req, res) => {
  res.json({
    message: "FocusFlow Backend API is running 🚀",
    status: "healthy",
  });
});

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "FocusFlow API",
    timestamp: new Date(),
  });
});

/* =========================================================
   API ROUTES
========================================================= */

// Authentication
app.use("/api/auth", require("./routes/authRoutes"));

// Tasks
app.use("/api/tasks", require("./routes/taskRoutes"));

// Analytics
app.use("/api/analytics", require("./routes/analyticsRoutes"));

// Admin
app.use("/api/admin", require("./routes/adminRoutes"));

/* =========================================================
   404 ROUTE HANDLER
========================================================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

/* =========================================================
   GLOBAL ERROR HANDLER
========================================================= */

app.use((err, req, res, next) => {
  console.error("[Global Server Error]", err);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",

    // Hide stack trace in production
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

/* =========================================================
   SERVER
========================================================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[FocusFlow Backend] Server running on port ${PORT}`);
});
