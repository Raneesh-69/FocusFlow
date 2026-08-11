import React, { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { useNavigate } from "react-router-dom";
export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  /*
    =========================================================
    FORM HANDLING
    =========================================================
    */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  /*
    =========================================================
    LOGIN
    =========================================================
    */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      addToast("Please enter both email and password", "warning");
      return;
    }

    try {
      setLoading(true);

      await login(email, password);

      addToast("Login successful! Welcome back 🎉", "success");
    } catch (error) {
      console.error("[Login Error]", error);

      addToast(error.message || "Invalid email or password", "error");
    } finally {
      setLoading(false);
    }
  };

  /*
    =========================================================
    CREATE ACCOUNT
    =========================================================
    */

  /*
    =========================================================
    UI
    =========================================================
    */

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1.5rem",
        position: "relative",
      }}
    >
      <motion.div
        initial={{
          opacity: 0,
          y: 20,
          scale: 0.96,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.4,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{
          width: "100%",
          maxWidth: "420px",
        }}
      >
        {/* Header */}

        <div
          style={{
            textAlign: "center",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "var(--accent-gradient)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "1rem",
              boxShadow: "0 8px 24px var(--accent-glow)",
            }}
          >
            <Zap size={26} color="#ffffff" />
          </div>

          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              marginBottom: "0.5rem",
            }}
          >
            Welcome back to <span className="gradient-text">FocusFlow</span>
          </h1>

          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.9rem",
            }}
          >
            Enter your credentials to access your productivity workspace.
          </p>
        </div>

        {/* Card */}

        <div
          className="glass-panel"
          style={{
            padding: "28px",
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            {/* Email */}

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "var(--text-secondary)",
                  marginBottom: "6px",
                }}
              >
                Email Address
              </label>

              <div
                style={{
                  position: "relative",
                }}
              >
                <Mail
                  size={18}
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
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="alex@example.com"
                  className="form-input"
                  style={{
                    paddingLeft: "40px",
                  }}
                  required
                />
              </div>
            </div>

            {/* Password */}

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "var(--text-secondary)",
                  marginBottom: "6px",
                }}
              >
                Password
              </label>

              <div
                style={{
                  position: "relative",
                }}
              >
                <Lock
                  size={18}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)",
                  }}
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="form-input"
                  style={{
                    paddingLeft: "40px",
                    paddingRight: "40px",
                  }}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{
                width: "100%",
                marginTop: "8px",
                padding: "0.8rem",
              }}
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Register */}

          <div
            style={{
              textAlign: "center",
              marginTop: "1.25rem",
              paddingTop: "1.25rem",
              borderTop: "var(--glass-border)",
              fontSize: "0.875rem",
              color: "var(--text-secondary)",
            }}
          >
            Don't have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/register")}
              style={{
                background: "none",
                border: "none",
                color: "var(--accent-primary)",
                fontWeight: 700,
                cursor: "pointer",
                padding: 0,
                fontSize: "inherit",
              }}
            >
              Create account
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
