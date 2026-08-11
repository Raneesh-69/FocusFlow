import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CommandPalette from "./CommandPalette";
import {
  Zap,
  LayoutDashboard,
  BarChart3,
  Settings,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  Command,
} from "lucide-react";

export const Navbar = () => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const navigate = useNavigate();

  const getInitials = (name) => {
    if (!name) return "FF";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "var(--glass-border)",
        background: "var(--bg-card)",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "0.85rem 1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Left Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
          <div
            onClick={() => navigate("/dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.65rem",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "var(--accent-gradient)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px var(--accent-glow)",
              }}
            >
              <Zap size={20} color="#ffffff" />
            </div>
            <div>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: "1.15rem",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.1,
                }}
              >
                FocusFlow
              </div>
              <div
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 600,
                  color: "var(--text-muted)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                Productivity OS
              </div>
            </div>
          </div>

          {/* Desktop Nav Tabs */}
          <nav
            className="desktop-nav"
            style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
          >
            <NavLink
              to="/dashboard"
              style={({ isActive }) => ({
                background: isActive ? "var(--bg-tertiary)" : "transparent",
                border: "none",
                color: isActive
                  ? "var(--text-primary)"
                  : "var(--text-secondary)",
                padding: "0.45rem 0.85rem",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "0.875rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                transition: "all 0.2s",
                textDecoration: "none",
              })}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </NavLink>
            <NavLink
              to="/analytics"
              style={({ isActive }) => ({
                background: isActive ? "var(--bg-tertiary)" : "transparent",
                border: "none",
                color: isActive
                  ? "var(--text-primary)"
                  : "var(--text-secondary)",
                padding: "0.45rem 0.85rem",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "0.875rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                transition: "all 0.2s",
                textDecoration: "none",
              })}
            >
              <BarChart3 size={16} />
              Analytics
            </NavLink>
            <NavLink
              to="/settings"
              style={({ isActive }) => ({
                background: isActive ? "var(--bg-tertiary)" : "transparent",
                border: "none",
                color: isActive
                  ? "var(--text-primary)"
                  : "var(--text-secondary)",
                padding: "0.45rem 0.85rem",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "0.875rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                transition: "all 0.2s",
                textDecoration: "none",
              })}
            >
              <Settings size={16} />
              Settings
            </NavLink>
          </nav>
        </div>

        {/* Right Tools & Profile */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {/* System Online Indicator */}
          <div
            className="system-status"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.35rem 0.75rem",
              borderRadius: "20px",
              background: "rgba(16, 185, 129, 0.08)",
              border: "1px solid rgba(16, 185, 129, 0.2)",
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "var(--success)",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                backgroundColor: "var(--success)",
                boxShadow: "0 0 8px var(--success)",
              }}
            />
            System Online
          </div>

          <button
            onClick={() => setCommandPaletteOpen(true)}
            style={{
              background: "var(--bg-tertiary)",
              border: "var(--glass-border)",
              color: "var(--text-primary)",
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            title="Open command palette"
            aria-label="Open command palette"
          >
            <Command size={18} />
          </button>

          <button
            onClick={toggleTheme}
            style={{
              background: "var(--bg-tertiary)",
              border: "var(--glass-border)",
              color: "var(--text-primary)",
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Profile & Avatar */}
          {user && (
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background: "var(--bg-tertiary)",
                  border: "var(--glass-border)",
                  color: "var(--accent-primary)",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {getInitials(user.name)}
              </div>
              <span
                className="user-name"
                style={{ fontWeight: 600, fontSize: "0.875rem" }}
              >
                {user.name}
              </span>
              <button
                onClick={logout}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  padding: "0.35rem",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  transition: "color 0.2s",
                }}
                title="Logout"
                aria-label="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: "none",
              background: "transparent",
              border: "none",
              color: "var(--text-primary)",
              cursor: "pointer",
              padding: "0.25rem",
            }}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Responsive Styles Injection */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-nav, .system-status, .user-name {
            display: none !important;
          }
          .mobile-toggle {
            display: flex !important;
          }
        }
      `}</style>

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onToggleTheme={toggleTheme}
        onLogout={logout}
      />

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            padding: "1rem 1.5rem",
            borderTop: "var(--glass-border)",
            background: "var(--bg-secondary)",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <NavLink
            to="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            style={({ isActive }) => ({
              background: isActive ? "var(--bg-tertiary)" : "transparent",
              border: "none",
              color: "var(--text-primary)",
              padding: "0.65rem 1rem",
              borderRadius: "8px",
              fontWeight: 600,
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              textDecoration: "none",
            })}
          >
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink
            to="/analytics"
            onClick={() => setMobileMenuOpen(false)}
            style={({ isActive }) => ({
              background: isActive ? "var(--bg-tertiary)" : "transparent",
              border: "none",
              color: "var(--text-primary)",
              padding: "0.65rem 1rem",
              borderRadius: "8px",
              fontWeight: 600,
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              textDecoration: "none",
            })}
          >
            <BarChart3 size={18} /> Analytics
          </NavLink>
          <NavLink
            to="/settings"
            onClick={() => setMobileMenuOpen(false)}
            style={({ isActive }) => ({
              background: isActive ? "var(--bg-tertiary)" : "transparent",
              border: "none",
              color: "var(--text-primary)",
              padding: "0.65rem 1rem",
              borderRadius: "8px",
              fontWeight: 600,
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              textDecoration: "none",
            })}
          >
            <Settings size={18} /> Settings
          </NavLink>
        </div>
      )}
    </header>
  );
};

export default Navbar;
