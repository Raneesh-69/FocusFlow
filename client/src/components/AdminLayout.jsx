import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Activity,
  Settings,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/activity", label: "Activity", icon: Activity },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const AdminLayout = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background:
          "linear-gradient(135deg, rgba(17,24,39,0.96), rgba(30,27,75,0.95))",
      }}
    >
      <header
        className="glass-panel"
        style={{
          margin: "1rem 1rem 0",
          borderRadius: "24px",
          padding: "1rem 1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: "1rem",
          zIndex: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "14px",
              background: "var(--accent-gradient)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 24px var(--accent-glow)",
            }}
          >
            <ShieldCheck size={20} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: "1rem", fontWeight: 800 }}>
              FocusFlow Admin
            </div>
            <div style={{ fontSize: "0.77rem", color: "var(--text-muted)" }}>
              Control Center
            </div>
          </div>
        </div>
        <button
          className="btn-secondary"
          onClick={() => setMobileOpen((prev) => !prev)}
          style={{ display: "none", padding: "0.6rem" }}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <div style={{ flex: 1, display: "flex", gap: "1rem", padding: "1rem" }}>
        <aside
          className="glass-panel"
          style={{
            width: "270px",
            borderRadius: "24px",
            padding: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            alignSelf: "flex-start",
            position: "sticky",
            top: "6rem",
          }}
        >
          <div
            style={{
              padding: "0.75rem 0.85rem",
              borderRadius: "16px",
              background: "rgba(99,102,241,0.12)",
              border: "1px solid rgba(99,102,241,0.22)",
              marginBottom: "0.25rem",
            }}
          >
            <div
              style={{
                fontSize: "0.8rem",
                fontWeight: 700,
                color: "var(--accent-primary)",
                marginBottom: "0.25rem",
              }}
            >
              Signed in as
            </div>
            <div style={{ fontWeight: 700 }}>{user?.name || "Admin"}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              {user?.email || ""}
            </div>
          </div>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              onClick={() => setMobileOpen(false)}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.8rem 0.9rem",
                borderRadius: "14px",
                color: isActive
                  ? "var(--text-primary)"
                  : "var(--text-secondary)",
                background: isActive ? "rgba(99,102,241,0.16)" : "transparent",
                border: isActive
                  ? "1px solid rgba(99,102,241,0.26)"
                  : "1px solid transparent",
                fontWeight: 700,
                textDecoration: "none",
                transition: "all 0.2s ease",
              })}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </aside>

        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: "fixed",
              inset: "0",
              background: "rgba(2,6,23,0.82)",
              zIndex: 25,
              padding: "1rem",
            }}
          >
            <div
              className="glass-panel"
              style={{
                borderRadius: "20px",
                padding: "1rem",
                marginTop: "5rem",
              }}
            >
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/admin"}
                  onClick={() => setMobileOpen(false)}
                  style={({ isActive }) => ({
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.85rem",
                    borderRadius: "12px",
                    marginBottom: "0.4rem",
                    color: isActive ? "white" : "var(--text-secondary)",
                    background: isActive
                      ? "rgba(99,102,241,0.18)"
                      : "transparent",
                    textDecoration: "none",
                    fontWeight: 700,
                  })}
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}

        <main style={{ flex: 1, minWidth: 0 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
