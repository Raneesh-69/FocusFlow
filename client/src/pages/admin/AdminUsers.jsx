import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useToast } from "../../components/Toast";
import { api } from "../../services/api";
import {
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  ShieldCheck,
  UserX,
  KeyRound,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Modal = ({ open, title, children, onClose }) => {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2,6,23,0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: "1rem",
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{
          width: "100%",
          maxWidth: "560px",
          background: "var(--bg-secondary)",
          borderRadius: "20px",
          border: "var(--glass-border)",
          padding: "1.25rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1rem",
          }}
        >
          <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
};

const AdminUsers = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    status: "active",
  });
  const [passwordForm, setPasswordForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminUsers({
        search,
        role: roleFilter,
        status: statusFilter,
        page,
        limit: 8,
      });
      setUsers(res.users || []);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      addToast(err.message || "Unable to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [search, roleFilter, statusFilter, page]);

  const filteredUsers = useMemo(() => users, [users]);

  const openCreate = () => {
    setForm({
      name: "",
      email: "",
      password: "",
      role: "user",
      status: "active",
    });
    setShowCreateModal(true);
  };

  const openEdit = (userItem) => {
    setSelectedUser(userItem);
    setForm({
      name: userItem.name,
      email: userItem.email,
      role: userItem.role,
      status: userItem.status,
      password: "",
    });
    setShowEditModal(true);
  };

  const openResetPassword = (userItem) => {
    setSelectedUser(userItem);
    setPasswordForm({ newPassword: "", confirmPassword: "" });
    setShowPasswordModal(true);
  };

  const openDelete = (userItem) => {
    setSelectedUser(userItem);
    setShowDeleteModal(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createAdminUser(form);
      addToast("User created successfully", "success");
      setShowCreateModal(false);
      loadUsers();
    } catch (err) {
      addToast(err.message || "Unable to create user", "error");
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await api.updateAdminUser(selectedUser._id, {
        name: form.name,
        email: form.email,
        role: form.role,
        status: form.status,
      });
      addToast("User updated successfully", "success");
      setShowEditModal(false);
      loadUsers();
    } catch (err) {
      addToast(err.message || "Unable to update user", "error");
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      addToast("Password must be at least 6 characters", "warning");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addToast("Passwords do not match", "error");
      return;
    }
    try {
      await api.resetAdminUserPassword(selectedUser._id, {
        newPassword: passwordForm.newPassword,
      });
      addToast("Password updated successfully", "success");
      setShowPasswordModal(false);
    } catch (err) {
      addToast(err.message || "Unable to update password", "error");
    }
  };

  const handleDelete = async () => {
    try {
      await api.deleteAdminUser(selectedUser._id);
      addToast("User deleted successfully", "success");
      setShowDeleteModal(false);
      loadUsers();
    } catch (err) {
      addToast(err.message || "Unable to delete user", "error");
    }
  };

  const toggleStatus = async (userItem) => {
    try {
      await api.toggleAdminUserStatus(
        userItem._id,
        userItem.status === "active" ? "disabled" : "active",
      );
      addToast(
        userItem.status === "active" ? "User disabled" : "User enabled",
        "success",
      );
      loadUsers();
    } catch (err) {
      addToast(err.message || "Unable to update status", "error");
    }
  };

  const toggleRole = async (userItem) => {
    try {
      await api.toggleAdminUserRole(
        userItem._id,
        userItem.role === "admin" ? "user" : "admin",
      );
      addToast("Role updated successfully", "success");
      loadUsers();
    } catch (err) {
      addToast(err.message || "Unable to update role", "error");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
    >
      <section
        className="glass-panel"
        style={{
          borderRadius: "24px",
          padding: "22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "0.78rem",
              color: "var(--accent-primary)",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            User Management
          </div>
          <h1
            style={{ fontSize: "1.7rem", fontWeight: 800, marginTop: "0.3rem" }}
          >
            Manage accounts and roles
          </h1>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={18} /> Add User
        </button>
      </section>

      <section
        className="glass-panel"
        style={{ borderRadius: "24px", padding: "16px" }}
      >
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            marginBottom: "1rem",
          }}
        >
          <div style={{ position: "relative", minWidth: "240px", flex: 1 }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
              }}
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="form-input"
              style={{ paddingLeft: "38px" }}
              placeholder="Search users"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="form-input"
            style={{ maxWidth: "140px" }}
          >
            <option value="All">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="form-input"
            style={{ maxWidth: "140px" }}
          >
            <option value="All">All Status</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>

        {loading ? (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="glass-panel"
                style={{ height: "62px", borderRadius: "16px" }}
              />
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div
            className="glass-panel"
            style={{
              padding: "24px",
              textAlign: "center",
              color: "var(--text-secondary)",
            }}
          >
            No users found
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    textAlign: "left",
                    color: "var(--text-muted)",
                    fontSize: "0.8rem",
                  }}
                >
                  <th style={{ padding: "0.8rem 0.5rem" }}>Name</th>
                  <th style={{ padding: "0.8rem 0.5rem" }}>Email</th>
                  <th style={{ padding: "0.8rem 0.5rem" }}>Role</th>
                  <th style={{ padding: "0.8rem 0.5rem" }}>Status</th>
                  <th style={{ padding: "0.8rem 0.5rem" }}>Joined</th>
                  <th style={{ padding: "0.8rem 0.5rem" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((item) => (
                  <tr
                    key={item._id}
                    style={{
                      borderTop: "1px solid var(--border-color)",
                      transition: "background 0.2s ease",
                    }}
                  >
                    <td style={{ padding: "0.8rem 0.5rem", fontWeight: 700 }}>
                      {item.name}
                    </td>
                    <td
                      style={{
                        padding: "0.8rem 0.5rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {item.email}
                    </td>
                    <td style={{ padding: "0.8rem 0.5rem" }}>
                      <span
                        style={{
                          padding: "0.3rem 0.6rem",
                          borderRadius: "999px",
                          background:
                            item.role === "admin"
                              ? "rgba(99,102,241,0.16)"
                              : "rgba(16,185,129,0.12)",
                          color:
                            item.role === "admin"
                              ? "var(--accent-primary)"
                              : "var(--success)",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                        }}
                      >
                        {item.role}
                      </span>
                    </td>
                    <td style={{ padding: "0.8rem 0.5rem" }}>
                      <span
                        style={{
                          padding: "0.3rem 0.6rem",
                          borderRadius: "999px",
                          background:
                            item.status === "active"
                              ? "rgba(16,185,129,0.12)"
                              : "rgba(245,158,11,0.12)",
                          color:
                            item.status === "active"
                              ? "var(--success)"
                              : "var(--warning)",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                        }}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "0.8rem 0.5rem",
                        color: "var(--text-secondary)",
                        fontSize: "0.85rem",
                      }}
                    >
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "0.8rem 0.5rem" }}>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.45rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          className="btn-secondary"
                          onClick={() => openEdit(item)}
                          style={{ padding: "0.4rem 0.6rem" }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="btn-secondary"
                          onClick={() => openResetPassword(item)}
                          style={{ padding: "0.4rem 0.6rem" }}
                        >
                          <KeyRound size={14} />
                        </button>
                        <button
                          className="btn-secondary"
                          onClick={() => toggleStatus(item)}
                          style={{ padding: "0.4rem 0.6rem" }}
                        >
                          <UserX size={14} />
                        </button>
                        <button
                          className="btn-secondary"
                          onClick={() => toggleRole(item)}
                          style={{ padding: "0.4rem 0.6rem" }}
                        >
                          <ShieldCheck size={14} />
                        </button>
                        {user?._id !== item._id && (
                          <button
                            className="btn-secondary"
                            onClick={() => openDelete(item)}
                            style={{ padding: "0.4rem 0.6rem" }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "1rem",
          }}
        >
          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Page {page} of {totalPages}
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="btn-secondary"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className="btn-secondary"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      <Modal
        open={showCreateModal}
        title="Add user"
        onClose={() => setShowCreateModal(false)}
      >
        <form
          onSubmit={handleCreate}
          style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
        >
          <input
            className="form-input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name"
            required
          />
          <input
            className="form-input"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            required
          />
          <input
            className="form-input"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Password"
            required
          />
          <select
            className="form-input"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <select
            className="form-input"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.5rem",
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create user
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showEditModal}
        title="Edit user"
        onClose={() => setShowEditModal(false)}
      >
        <form
          onSubmit={handleEdit}
          style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
        >
          <input
            className="form-input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name"
            required
          />
          <input
            className="form-input"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            required
          />
          <select
            className="form-input"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <select
            className="form-input"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.5rem",
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowEditModal(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save changes
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showPasswordModal}
        title="Reset password"
        onClose={() => setShowPasswordModal(false)}
      >
        <form
          onSubmit={handlePasswordReset}
          style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
        >
          <input
            className="form-input"
            type="password"
            value={passwordForm.newPassword}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, newPassword: e.target.value })
            }
            placeholder="New password"
            required
          />
          <input
            className="form-input"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={(e) =>
              setPasswordForm({
                ...passwordForm,
                confirmPassword: e.target.value,
              })
            }
            placeholder="Confirm password"
            required
          />
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.5rem",
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowPasswordModal(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Update password
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showDeleteModal}
        title="Delete user"
        onClose={() => setShowDeleteModal(false)}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <p style={{ color: "var(--text-secondary)" }}>
            Are you sure you want to permanently delete this user?
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.5rem",
            }}
          >
            <button
              className="btn-secondary"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </button>
            <button className="btn-primary" onClick={handleDelete}>
              Delete user
            </button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default AdminUsers;
