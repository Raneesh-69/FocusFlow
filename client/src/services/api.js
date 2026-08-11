const API_BASE_URL = "/api";

/**
 * Unified fetch wrapper handling headers, JWT auth, JSON body formatting, and standard error extraction.
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem("focusflow_token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === "object") {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // Handle token expiry / 401 unauthorized
    if (response.status === 401) {
      // Don't auto-redirect on login or register check
      if (
        !endpoint.includes("/auth/login") &&
        !endpoint.includes("/auth/register")
      ) {
        localStorage.removeItem("focusflow_token");
      }
    }

    const data = await response.json().catch(() => ({}));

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
    if (!err.status) {
      // Network error or server completely down
      const netErr = new Error(
        "Server unavailable. Please check your internet connection or server state.",
      );
      netErr.status = 503;
      throw netErr;
    }
    throw err;
  }
}

export const api = {
  // Auth API
  register: (userData) =>
    request("/auth/register", { method: "POST", body: userData }),
  login: (credentials) =>
    request("/auth/login", { method: "POST", body: credentials }),
  getMe: () => request("/auth/me", { method: "GET" }),

  // Tasks API
  getTasks: () => request("/tasks", { method: "GET" }),
  createTask: (taskData) =>
    request("/tasks", { method: "POST", body: taskData }),
  updateTask: (id, updates) =>
    request(`/tasks/${id}`, { method: "PATCH", body: updates }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),

  // Analytics API
  getAnalytics: () => request("/analytics", { method: "GET" }),

  // Admin API
  adminLogin: (credentials) =>
    request("/admin/login", { method: "POST", body: credentials }),
  getHealth: () => request("/health", { method: "GET" }),
  getAdminStats: () => request("/admin/stats", { method: "GET" }),
  getAdminUsers: (params = {}) =>
    request(`/admin/users?${new URLSearchParams(params).toString()}`, {
      method: "GET",
    }),
  createAdminUser: (payload) =>
    request("/admin/users", { method: "POST", body: payload }),
  updateAdminUser: (id, payload) =>
    request(`/admin/users/${id}`, { method: "PATCH", body: payload }),
  deleteAdminUser: (id) => request(`/admin/users/${id}`, { method: "DELETE" }),
  toggleAdminUserStatus: (id, status) =>
    request(`/admin/users/${id}/status`, { method: "PATCH", body: { status } }),
  toggleAdminUserRole: (id, role) =>
    request(`/admin/users/${id}/role`, { method: "PATCH", body: { role } }),
  resetAdminUserPassword: (id, payload) =>
    request(`/admin/users/${id}/password`, { method: "PATCH", body: payload }),
  getAdminAnalytics: () => request("/admin/analytics", { method: "GET" }),
  getAdminActivity: () => request("/admin/activity", { method: "GET" }),
  getAdminGrowth: () => request("/admin/analytics/users", { method: "GET" }),
  getAdminSecurity: () => request("/admin/security", { method: "GET" }),
  updateAdminProfile: (payload) =>
    request("/admin/me", { method: "PATCH", body: payload }),
  updateAdminPassword: (payload) =>
    request("/admin/me", { method: "PATCH", body: payload }),
};

export default api;
