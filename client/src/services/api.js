/**
 * FocusFlow API Service
 *
 * Centralized API client for communicating with the
 * FocusFlow Node.js / Express backend.
 *
 * Local development:
 *   VITE_API_URL=http://localhost:5000
 *
 * Production:
 *   VITE_API_URL=https://focusflow-clo3.onrender.com
 */

// Use VITE_API_URL when available.
// Fallback to the local backend during development.
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Remove trailing slash if someone adds one to the environment variable.
const BASE_URL = API_BASE_URL.replace(/\/$/, "");

/**
 * Unified fetch wrapper.
 *
 * Handles:
 * - JSON headers
 * - JWT authentication
 * - JSON request bodies
 * - API errors
 * - expired authentication tokens
 * - network/server errors
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem("focusflow_token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Add JWT token when available
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  // Automatically stringify JavaScript objects
  if (
    options.body &&
    typeof options.body === "object" &&
    !(options.body instanceof FormData)
  ) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${BASE_URL}/api${endpoint}`, config);

    // Handle unauthorized requests
    if (response.status === 401) {
      // Don't remove token during login/register failures
      if (
        !endpoint.includes("/auth/login") &&
        !endpoint.includes("/auth/register")
      ) {
        localStorage.removeItem("focusflow_token");
        localStorage.removeItem("focusflow_user");
      }
    }

    // Safely parse JSON
    const data = await response.json().catch(() => ({}));

    // Handle HTTP errors
    if (!response.ok) {
      const error = new Error(
        data.message || `Request failed with status ${response.status}`,
      );

      error.status = response.status;
      error.data = data;

      throw error;
    }

    return data;
  } catch (err) {
    // Network/server unavailable
    if (!err.status) {
      const networkError = new Error(
        "Server unavailable. Please check your internet connection or try again later.",
      );

      networkError.status = 503;
      networkError.originalError = err;

      throw networkError;
    }

    throw err;
  }
}

/*
=========================================================
FOCUSFLOW API
=========================================================
*/

export const api = {
  /*
    =====================================================
    AUTHENTICATION
    =====================================================
    */

  register: (userData) =>
    request("/auth/register", {
      method: "POST",
      body: userData,
    }),

  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: credentials,
    }),

  getMe: () =>
    request("/auth/me", {
      method: "GET",
    }),

  /*
    =====================================================
    TASKS
    =====================================================
    */

  getTasks: () =>
    request("/tasks", {
      method: "GET",
    }),

  createTask: (taskData) =>
    request("/tasks", {
      method: "POST",
      body: taskData,
    }),

  updateTask: (id, updates) =>
    request(`/tasks/${id}`, {
      method: "PATCH",
      body: updates,
    }),

  deleteTask: (id) =>
    request(`/tasks/${id}`, {
      method: "DELETE",
    }),

  /*
    =====================================================
    ANALYTICS
    =====================================================
    */

  getAnalytics: () =>
    request("/analytics", {
      method: "GET",
    }),

  /*
    =====================================================
    ADMIN AUTHENTICATION
    =====================================================
    */

  adminLogin: (credentials) =>
    request("/admin/login", {
      method: "POST",
      body: credentials,
    }),

  /*
    =====================================================
    HEALTH
    =====================================================
    */

  getHealth: () =>
    request("/health", {
      method: "GET",
    }),

  /*
    =====================================================
    ADMIN - STATISTICS
    =====================================================
    */

  getAdminStats: () =>
    request("/admin/stats", {
      method: "GET",
    }),

  /*
    =====================================================
    ADMIN - USERS
    =====================================================
    */

  getAdminUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return request(`/admin/users${query ? `?${query}` : ""}`, {
      method: "GET",
    });
  },

  createAdminUser: (payload) =>
    request("/admin/users", {
      method: "POST",
      body: payload,
    }),

  updateAdminUser: (id, payload) =>
    request(`/admin/users/${id}`, {
      method: "PATCH",
      body: payload,
    }),

  deleteAdminUser: (id) =>
    request(`/admin/users/${id}`, {
      method: "DELETE",
    }),

  toggleAdminUserStatus: (id, status) =>
    request(`/admin/users/${id}/status`, {
      method: "PATCH",
      body: {
        status,
      },
    }),

  toggleAdminUserRole: (id, role) =>
    request(`/admin/users/${id}/role`, {
      method: "PATCH",
      body: {
        role,
      },
    }),

  resetAdminUserPassword: (id, payload) =>
    request(`/admin/users/${id}/password`, {
      method: "PATCH",
      body: payload,
    }),

  /*
    =====================================================
    ADMIN - ANALYTICS
    =====================================================
    */

  getAdminAnalytics: () =>
    request("/admin/analytics", {
      method: "GET",
    }),

  getAdminActivity: () =>
    request("/admin/activity", {
      method: "GET",
    }),

  getAdminGrowth: () =>
    request("/admin/analytics/users", {
      method: "GET",
    }),

  /*
    =====================================================
    ADMIN - SECURITY
    =====================================================
    */

  getAdminSecurity: () =>
    request("/admin/security", {
      method: "GET",
    }),

  /*
    =====================================================
    ADMIN - PROFILE
    =====================================================
    */

  updateAdminProfile: (payload) =>
    request("/admin/me", {
      method: "PATCH",
      body: payload,
    }),

  updateAdminPassword: (payload) =>
    request("/admin/me/password", {
      method: "PATCH",
      body: payload,
    }),
};

/*
=========================================================
EXPORT
=========================================================
*/

export default api;
