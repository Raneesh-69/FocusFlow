const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Task = require("../models/Task");
const AuditLog = require("../models/AuditLog");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "fallback_secret", {
    expiresIn: "30d",
  });
};

// Helper: Log Admin Activity
const logActivity = async (
  adminUser,
  action,
  targetUser,
  details,
  metadata = {},
) => {
  try {
    await AuditLog.create({
      admin: adminUser._id,
      adminName: adminUser.name,
      action,
      targetUser: targetUser ? targetUser._id : null,
      targetUserName: targetUser ? targetUser.name : "",
      details,
      metadata,
    });
  } catch (err) {
    console.error("[AuditLog Error]", err.message);
  }
};

// Helper: Check if target user is the last remaining active admin
const isLastActiveAdmin = async (userId) => {
  const activeAdmins = await User.find({ role: "admin", status: "active" });
  if (activeAdmins.length <= 1) {
    const isThisAdmin = activeAdmins.some(
      (a) => a._id.toString() === userId.toString(),
    );
    if (isThisAdmin) {
      return true;
    }
  }
  return false;
};

// @desc    Admin Portal Login
// @route   POST /api/admin/login
// @access  Public (verifies role === 'admin')
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      await AuditLog.create({
        admin: null,
        adminName: email.toLowerCase().trim(),
        action: "ADMIN_LOGIN_FAILED",
        details: "Failed admin login attempt",
        metadata: {
          reason: "user-not-found",
          email: email.toLowerCase().trim(),
          ip: req.ip,
        },
      });
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.status === "disabled") {
      await AuditLog.create({
        admin: null,
        adminName: user.email,
        action: "ADMIN_LOGIN_FAILED",
        details: "Disabled admin account attempted to log in",
        metadata: { reason: "disabled-account", email: user.email, ip: req.ip },
      });
      return res.status(403).json({
        message:
          "Your account has been disabled. Please contact an administrator.",
      });
    }

    if (user.role !== "admin") {
      return res.status(403).json({
        message:
          "Access denied. Account does not have administrative privileges.",
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      await AuditLog.create({
        admin: null,
        adminName: user.email,
        action: "ADMIN_LOGIN_FAILED",
        details: "Invalid admin password attempt",
        metadata: { reason: "bad-password", email: user.email, ip: req.ip },
      });
      return res.status(401).json({ message: "Invalid email or password" });
    }

    user.lastLoginAt = new Date();
    await user.save();

    await logActivity(
      user,
      "ADMIN_LOGIN",
      user,
      "Admin logged in into Control Center",
    );

    const token = generateToken(user._id);
    return res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
      },
      token,
    });
  } catch (error) {
    console.error("[Admin Login Error]", error);
    return res.status(500).json({ message: "Server Error during admin login" });
  }
};

// @desc    Get Admin Overview Statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getAdminStatsData = async () => {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);

  const [
    totalUsers,
    activeUsers,
    disabledUsers,
    adminUsers,
    normalUsers,
    newUsersToday,
    newUsersThisWeek,
    totalTasks,
    completedTasks,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ status: "active" }),
    User.countDocuments({ status: "disabled" }),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({ role: "user" }),
    User.countDocuments({ createdAt: { $gte: startOfToday } }),
    User.countDocuments({ createdAt: { $gte: startOfWeek } }),
    Task.countDocuments({}),
    Task.countDocuments({ completed: true }),
  ]);

  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalUsers,
    activeUsers,
    disabledUsers,
    adminUsers,
    normalUsers,
    newUsersToday,
    newUsersThisWeek,
    totalTasks,
    completedTasks,
    completionRate,
  };
};

const getAdminStats = async (req, res) => {
  try {
    const stats = await getAdminStatsData();
    return res.json(stats);
  } catch (error) {
    console.error("[Admin Stats Error]", error);
    return res
      .status(500)
      .json({ message: "Failed to retrieve admin statistics" });
  }
};

// @desc    Get Users with search, filter, sort, pagination, and task metrics
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
  try {
    const {
      search,
      role,
      status,
      sort = "createdAt",
      order = "desc",
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      query.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    if (role && role !== "All") {
      query.role = role.toLowerCase();
    }

    if (status && status !== "All") {
      query.status = status.toLowerCase();
    }

    const sortOption = {};
    const sortField = sort === "joined" ? "createdAt" : sort;
    sortOption[sortField] = order === "asc" ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, totalCount] = await Promise.all([
      User.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .select("-password"),
      User.countDocuments(query),
    ]);

    // Aggregate task stats for each user
    const usersWithStats = await Promise.all(
      users.map(async (u) => {
        const uObj = u.toObject();
        const userTasks = await Task.find({ user: u._id });
        const total = userTasks.length;
        const completed = userTasks.filter((t) => t.completed).length;
        const active = total - completed;
        const productivity =
          total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
          ...uObj,
          taskStats: {
            total,
            completed,
            active,
            productivity,
          },
        };
      }),
    );

    return res.json({
      users: usersWithStats,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
    });
  } catch (error) {
    console.error("[Get Users Error]", error);
    return res.status(500).json({ message: "Failed to retrieve users" });
  }
};

// @desc    Get User Details
// @route   GET /api/admin/users/:id
// @access  Private (Admin)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const userTasks = await Task.find({ user: user._id }).sort({
      createdAt: -1,
    });
    const total = userTasks.length;
    const completed = userTasks.filter((t) => t.completed).length;
    const active = total - completed;
    const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;

    const userActivity = await AuditLog.find({ targetUser: user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    return res.json({
      user,
      taskStats: {
        total,
        completed,
        active,
        productivity,
      },
      tasks: userTasks,
      activity: userActivity,
    });
  } catch (error) {
    console.error("[Get User Details Error]", error);
    return res.status(500).json({ message: "Failed to retrieve user details" });
  }
};

// @desc    Create User (Admin)
// @route   POST /api/admin/users
// @access  Private (Admin)
const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "user",
      status = "active",
    } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide name, email, and password" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const userExists = await User.findOne({
      email: email.toLowerCase().trim(),
    });
    if (userExists) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: role.toLowerCase(),
      status: status.toLowerCase(),
    });

    await logActivity(
      req.user,
      "CREATE_USER",
      user,
      `Created new user ${user.name} (${user.email}) as ${user.role}`,
    );

    return res.status(201).json(user);
  } catch (error) {
    console.error("[Admin Create User Error]", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to create user" });
  }
};

// @desc    Update User (Admin)
// @route   PATCH /api/admin/users/:id
// @access  Private (Admin)
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { name, email, role, status } = req.body;

    // Safety checks
    if (user._id.toString() === req.user._id.toString()) {
      if (status === "disabled") {
        return res
          .status(400)
          .json({ message: "You cannot disable your own account." });
      }
      if (role && role !== "admin") {
        return res.status(400).json({
          message: "You cannot remove your own administrative privileges.",
        });
      }
    }

    if (status === "disabled" && user.role === "admin") {
      const isLast = await isLastActiveAdmin(user._id);
      if (isLast) {
        return res.status(400).json({
          message: "Cannot disable the last remaining active administrator.",
        });
      }
    }

    if (role === "user" && user.role === "admin") {
      const isLast = await isLastActiveAdmin(user._id);
      if (isLast) {
        return res.status(400).json({
          message:
            "Cannot remove administrative role from the last remaining administrator.",
        });
      }
    }

    if (name) user.name = name.trim();
    if (email) user.email = email.toLowerCase().trim();
    if (role) user.role = role.toLowerCase();
    if (status) user.status = status.toLowerCase();

    const updatedUser = await user.save();

    await logActivity(
      req.user,
      "UPDATE_USER",
      updatedUser,
      `Updated user details for ${updatedUser.name}`,
    );

    return res.json(updatedUser);
  } catch (error) {
    console.error("[Admin Update User Error]", error);
    return res.status(500).json({ message: "Failed to update user" });
  }
};

// @desc    Delete User (Admin)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Safety checks
    if (user._id.toString() === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: "You cannot delete your own account." });
    }

    if (user.role === "admin") {
      const isLast = await isLastActiveAdmin(user._id);
      if (isLast) {
        return res.status(400).json({
          message: "Cannot delete the last remaining active administrator.",
        });
      }
    }

    // Remove user's tasks
    await Task.deleteMany({ user: user._id });

    // Remove user
    await User.deleteOne({ _id: user._id });

    await logActivity(
      req.user,
      "DELETE_USER",
      null,
      `Deleted user ${user.name} (${user.email}) and all associated tasks`,
    );

    return res.json({
      message: "User deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    console.error("[Admin Delete User Error]", error);
    return res.status(500).json({ message: "Failed to delete user" });
  }
};

// @desc    Update User Status (Enable/Disable)
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !["active", "disabled"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Valid status required (active or disabled)" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (
      user._id.toString() === req.user._id.toString() &&
      status === "disabled"
    ) {
      return res
        .status(400)
        .json({ message: "You cannot disable your own account." });
    }

    if (status === "disabled" && user.role === "admin") {
      const isLast = await isLastActiveAdmin(user._id);
      if (isLast) {
        return res.status(400).json({
          message: "Cannot disable the last remaining active administrator.",
        });
      }
    }

    user.status = status;
    await user.save();

    const actionName = status === "disabled" ? "DISABLE_USER" : "ENABLE_USER";
    await logActivity(
      req.user,
      actionName,
      user,
      `Changed status of ${user.name} to ${status}`,
    );

    return res.json(user);
  } catch (error) {
    console.error("[Update Status Error]", error);
    return res.status(500).json({ message: "Failed to update user status" });
  }
};

// @desc    Update User Role (User/Admin)
// @route   PATCH /api/admin/users/:id/role
// @access  Private (Admin)
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !["user", "admin"].includes(role)) {
      return res
        .status(400)
        .json({ message: "Valid role required (user or admin)" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user._id.toString() === req.user._id.toString() && role === "user") {
      return res.status(400).json({
        message: "You cannot remove your own administrative privileges.",
      });
    }

    if (role === "user" && user.role === "admin") {
      const isLast = await isLastActiveAdmin(user._id);
      if (isLast) {
        return res.status(400).json({
          message:
            "Cannot remove administrative role from the last remaining administrator.",
        });
      }
    }

    user.role = role;
    await user.save();

    await logActivity(
      req.user,
      "CHANGE_ROLE",
      user,
      `Changed role of ${user.name} to ${role}`,
    );

    return res.json(user);
  } catch (error) {
    console.error("[Update Role Error]", error);
    return res.status(500).json({ message: "Failed to update user role" });
  }
};

// @desc    Reset User Password (Admin)
// @route   PATCH /api/admin/users/:id/password
// @access  Private (Admin)
const resetUserPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.password = newPassword;
    await user.save();

    await logActivity(
      req.user,
      "RESET_PASSWORD",
      user,
      `Reset password for user ${user.name}`,
    );

    return res.json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("[Reset Password Error]", error);
    return res.status(500).json({ message: "Failed to reset user password" });
  }
};

// @desc    Get Audit / Activity Logs
// @route   GET /api/admin/activity
// @access  Private (Admin)
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(100);
    return res.json(logs);
  } catch (error) {
    console.error("[Get Audit Logs Error]", error);
    return res
      .status(500)
      .json({ message: "Failed to retrieve activity logs" });
  }
};

const getAdminAnalytics = async (req, res) => {
  try {
    const [stats, growth, taskActivity] = await Promise.all([
      getAdminStatsData(),
      getUserGrowthData(),
      getTaskActivityData(),
    ]);

    return res.json({
      totalUsers: stats.totalUsers,
      activeUsers: stats.activeUsers,
      disabledUsers: stats.disabledUsers,
      adminUsers: stats.adminUsers,
      normalUsers: stats.normalUsers,
      totalTasks: stats.totalTasks,
      completedTasks: stats.completedTasks,
      completionRate: stats.completionRate,
      growth,
      taskActivity,
    });
  } catch (error) {
    console.error("[Admin Analytics Error]", error);
    return res
      .status(500)
      .json({ message: "Failed to retrieve admin analytics" });
  }
};

const getAdminSecurity = async (req, res) => {
  try {
    const [
      disabledAccounts,
      activeAdmins,
      failedLogins,
      passwordResets,
      recentSecurityEvents,
      recentAdminLogins,
    ] = await Promise.all([
      User.countDocuments({ status: "disabled" }),
      User.countDocuments({ role: "admin", status: "active" }),
      AuditLog.countDocuments({ action: "ADMIN_LOGIN_FAILED" }),
      AuditLog.countDocuments({ action: "RESET_PASSWORD" }),
      AuditLog.find({
        action: {
          $in: [
            "ADMIN_LOGIN_FAILED",
            "RESET_PASSWORD",
            "DISABLE_USER",
            "ENABLE_USER",
            "CHANGE_ROLE",
          ],
        },
      })
        .sort({ createdAt: -1 })
        .limit(12)
        .select("action adminName targetUserName details createdAt metadata"),
      AuditLog.find({ action: "ADMIN_LOGIN" })
        .sort({ createdAt: -1 })
        .limit(6)
        .select("adminName details createdAt"),
    ]);

    return res.json({
      authenticationStatus:
        mongoose.connection.readyState === 1 ? "protected" : "warning",
      databaseStatus:
        mongoose.connection.readyState === 1 ? "online" : "warning",
      apiStatus: "online",
      disabledAccounts,
      activeAdmins,
      failedLogins,
      passwordResets,
      recentSecurityEvents,
      recentAdminLogins,
      lastChecked: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Admin Security Error]", error);
    return res
      .status(500)
      .json({ message: "Failed to retrieve security overview" });
  }
};

const getTaskActivityData = async () => {
  const tasks = await Task.find({}).sort({ createdAt: 1 });
  const activityMap = {};
  tasks.forEach((task) => {
    const date = task.createdAt.toISOString().split("T")[0];
    if (!activityMap[date]) {
      activityMap[date] = { date, completed: 0, active: 0 };
    }
    if (task.completed) {
      activityMap[date].completed += 1;
    } else {
      activityMap[date].active += 1;
    }
  });
  return Object.values(activityMap);
};

// @desc    Get User Growth Trend (Registrations by Date)
// @route   GET /api/admin/analytics/users
// @access  Private (Admin)
const getUserGrowthData = async () => {
  const users = await User.find({}).sort({ createdAt: 1 });

  const growthMap = {};
  users.forEach((u) => {
    const dateStr = u.createdAt.toISOString().split("T")[0];
    growthMap[dateStr] = (growthMap[dateStr] || 0) + 1;
  });

  return Object.keys(growthMap).map((date) => ({
    date,
    users: growthMap[date],
  }));
};

const getUserGrowth = async (req, res) => {
  try {
    const data = await getUserGrowthData();
    return res.json(data);
  } catch (error) {
    console.error("[User Growth Error]", error);
    return res
      .status(500)
      .json({ message: "Failed to calculate user growth analytics" });
  }
};

// @desc    Update Admin Profile & Password
// @route   PATCH /api/admin/me
// @access  Private (Admin)
const updateAdminProfile = async (req, res) => {
  try {
    const adminUser = await User.findById(req.user._id);
    if (!adminUser) {
      return res.status(404).json({ message: "Admin profile not found" });
    }

    const { name, email, currentPassword, newPassword } = req.body;

    if (name) adminUser.name = name.trim();
    if (email) adminUser.email = email.toLowerCase().trim();

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          message: "Current password is required to set a new password",
        });
      }

      const isMatch = await adminUser.matchPassword(currentPassword);
      if (!isMatch) {
        return res
          .status(400)
          .json({ message: "Current password is incorrect" });
      }

      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ message: "New password must be at least 6 characters long" });
      }

      adminUser.password = newPassword;
    }

    const updated = await adminUser.save();

    await logActivity(
      req.user,
      "UPDATE_USER",
      updated,
      `Admin updated their profile details`,
    );

    return res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      status: updated.status,
      createdAt: updated.createdAt,
      lastLoginAt: updated.lastLoginAt,
    });
  } catch (error) {
    console.error("[Update Admin Profile Error]", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to update admin profile" });
  }
};

module.exports = {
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
};
