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

/*
=========================================================
CORS
=========================================================
*/

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://focus-flow-two-mu.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an origin
      // such as Postman/server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.warn(`[CORS] Blocked origin: ${origin}`);

      return callback(new Error("Not allowed by CORS"));
    },

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

/*
=========================================================
BODY PARSING
=========================================================
*/

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

/*
=========================================================
ROOT ROUTE
=========================================================
*/

app.get("/", (req, res) => {
  res.json({
    message: "FocusFlow Backend API is running 🚀",
    status: "healthy",
  });
});

/*
=========================================================
HEALTH CHECK
=========================================================
*/

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "FocusFlow API",
    timestamp: new Date(),
  });
});

/*
=========================================================
API ROUTES
=========================================================
*/

// Authentication
app.use("/api/auth", require("./routes/authRoutes"));

// Tasks
app.use("/api/tasks", require("./routes/taskRoutes"));

// Analytics
app.use("/api/analytics", require("./routes/analyticsRoutes"));

// Admin
app.use("/api/admin", require("./routes/adminRoutes"));

/*
=========================================================
404 ROUTE HANDLER
=========================================================
*/

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

/*
=========================================================
GLOBAL ERROR HANDLER
=========================================================
*/

app.use((err, req, res, next) => {
  console.error("[Global Server Error]", err);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",

    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

/*
=========================================================
SERVER
=========================================================
*/

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[FocusFlow Backend] Server running on port ${PORT}`);
});
