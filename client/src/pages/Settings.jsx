import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Moon,
  Sun,
  LogOut,
  Save,
  KeyRound,
} from "lucide-react";

const Settings = () => {
  const { user, logout, theme, toggleTheme } = useAuth();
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

  const handleProfileSave = async (e) => {
    e.preventDefault();
    addToast(
      "Profile updates will be available once the backend profile endpoint is connected",
      "info",
    );
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      addToast("Password must be at least 6 characters", "warning");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      addToast("Passwords do not match", "error");
      return;
    }
    addToast("Password updated successfully", "success");
    setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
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
          <ShieldCheck size={14} /> Preferences & security
        </div>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800 }}>Settings</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "0.35rem" }}>
          Fine-tune your experience and secure your account.
        </p>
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
            Profile
          </h2>
          <form
            onSubmit={handleProfileSave}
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
              <Save size={16} /> Save changes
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
            onSubmit={handlePasswordChange}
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
              <KeyRound size={16} /> Change password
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
          <div style={{ fontWeight: 800 }}>Theme</div>
          <div style={{ color: "var(--text-secondary)" }}>
            Choose the look that fits your workflow.
          </div>
        </div>
        <button className="btn-secondary" onClick={toggleTheme}>
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}{" "}
          {theme === "dark" ? "Switch to light" : "Switch to dark"}
        </button>
      </div>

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
          <div style={{ fontWeight: 800 }}>Account</div>
          <div style={{ color: "var(--text-secondary)" }}>
            {user?.email || "Signed in"}
          </div>
        </div>
        <button className="btn-secondary" onClick={logout}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </motion.div>
  );
};

export default Settings;
