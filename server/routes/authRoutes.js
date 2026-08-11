const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

/*
=========================================================
AUTHENTICATION ROUTES
=========================================================
*/

// Register a new user
router.post("/register", registerUser);

// Login user
router.post("/login", loginUser);

// Get currently authenticated user
router.get("/me", protect, getMe);

module.exports = router;
