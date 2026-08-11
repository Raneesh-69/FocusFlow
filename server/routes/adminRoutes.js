const express = require("express");
const router = express.Router();
const {
  adminLogin,
  getAdminStats,
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus,
  updateUserRole,
  resetUserPassword,
  getAuditLogs,
  getUserGrowth,
  getAdminAnalytics,
  getAdminSecurity,
  updateAdminProfile,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

// Dedicated Admin Login (Public, but checks role === 'admin')
router.post("/login", adminLogin);

// Protected Admin Routes (require valid JWT + active status + role === 'admin')
router.use(protect);
router.use(requireAdmin);

router.get("/stats", getAdminStats);
router.get("/activity", getAuditLogs);
router.get("/analytics", getAdminAnalytics);
router.get("/analytics/users", getUserGrowth);
router.get("/security", getAdminSecurity);
router.patch("/me", updateAdminProfile);

router.route("/users").get(getUsers).post(createUser);

router
  .route("/users/:id")
  .get(getUserById)
  .patch(updateUser)
  .delete(deleteUser);

router.patch("/users/:id/status", updateUserStatus);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/password", resetUserPassword);

module.exports = router;
