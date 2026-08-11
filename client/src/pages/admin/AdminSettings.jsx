import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast";
import { api } from "../../services/api";
import {
  ShieldCheck,
  KeyRound,
  Mail,
  UserRound,
  Settings2,
} from "lucide-react";

const AdminSettings = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || "", email: user.email || "" });
    }
  }, [user]);

  const handleProfile = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const updated = await api.updateAdminProfile(profile);
      addToast("Profile updated", "success");
      setProfile({ name: updated.name || "", email: updated.email || "" });
    } catch (err) {
      addToast(err.message || "Unable to update profile", "error");
    } finally {
      setLoading(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      addToast("Password must be at least 6 characters", "warning");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      addToast("Passwords do not match", "error");
      return;
    }
    try {
      setLoading(true);
      await api.updateAdminPassword(passwords);
      addToast("Password updated successfully", "success");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      addToast(err.message || "Unable to update password", "error");
    } finally {
      setLoading(false);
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
        style={{ borderRadius: "24px", padding: "22px" }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "4px 10px",
            borderRadius: "999px",
            background: "rgba(99,102,241,0.12)",
            color: "var(--accent-primary)",
            fontSize: "0.78rem",
            fontWeight: 700,
            marginBottom: "0.75rem",
          }}
        >
          <Settings2 size={14} /> Admin settings
        </div>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800 }}>
          Secure your workspace
        </h1>
      </section>

      <section
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}
      >
        <div
          className="glass-panel"
          style={{ padding: "20px", borderRadius: "20px" }}
        >
          <h2
            style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "1rem" }}
          >
            Admin profile
          </h2>
          <form
            onSubmit={handleProfile}
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.35rem",
                  color: "var(--text-secondary)",
                }}
              >
                Name
              </label>
              <div style={{ position: "relative" }}>
                <UserRound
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
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  className="form-input"
                  style={{ paddingLeft: "38px" }}
                  required
                />
              </div>
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.35rem",
                  color: "var(--text-secondary)",
                }}
              >
                Email
              </label>
              <div style={{ position: "relative" }}>
                <Mail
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
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className="form-input"
                  style={{ paddingLeft: "38px" }}
                  required
                />
              </div>
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              Save changes
            </button>
          </form>
        </div>

        <div
          className="glass-panel"
          style={{ padding: "20px", borderRadius: "20px" }}
        >
          <h2
            style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "1rem" }}
          >
            Security
          </h2>
          <form
            onSubmit={handlePassword}
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            <input
              type="password"
              className="form-input"
              placeholder="Current password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
              required
            />
            <input
              type="password"
              className="form-input"
              placeholder="New password"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, newPassword: e.target.value })
              }
              required
            />
            <input
              type="password"
              className="form-input"
              placeholder="Confirm password"
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, confirmPassword: e.target.value })
              }
              required
            />
            <button className="btn-primary" type="submit" disabled={loading}>
              Change password
            </button>
          </form>
        </div>
      </section>

      <div
        className="glass-panel"
        style={{
          padding: "20px",
          borderRadius: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ fontWeight: 800 }}>Account status</div>
          <div style={{ color: "var(--text-secondary)" }}>
            {user?.role || "admin"} • {user?.status || "active"}
          </div>
        </div>
        <button className="btn-secondary" onClick={logout}>
          Logout
        </button>
      </div>
    </motion.div>
  );
};

export default AdminSettings;
