import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { UserRound, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";

const LoginSelection = () => {
  const navigate = useNavigate();

  const cards = [
    {
      icon: UserRound,
      title: "Continue as User",
      description: "Manage your tasks, track productivity, and stay focused.",
      action: "User Login",
      path: "/login/user",
      accent:
        "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(59,130,246,0.12))",
    },
    {
      icon: ShieldCheck,
      title: "Continue as Admin",
      description:
        "Manage users, analytics, system activity, and platform settings.",
      action: "Admin Login",
      path: "/admin/login",
      accent:
        "linear-gradient(135deg, rgba(139,92,246,0.25), rgba(6,182,212,0.12))",
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1.5rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.01, 1], opacity: [0.7, 1, 0.95] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 20% 20%, rgba(99,102,241,0.16), transparent 28%), radial-gradient(circle at 80% 30%, rgba(6,182,212,0.14), transparent 26%), radial-gradient(circle at 50% 80%, rgba(139,92,246,0.12), transparent 30%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          width: "100%",
          maxWidth: "980px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ textAlign: "center", marginBottom: "2rem" }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.45rem 0.8rem",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: "1rem",
            }}
          >
            <Sparkles size={15} color="var(--accent-primary)" />
            <span style={{ fontWeight: 700, fontSize: "0.8rem" }}>
              Welcome to FocusFlow
            </span>
          </div>
          <h1
            style={{
              fontSize: "clamp(2rem, 3.6vw, 3rem)",
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: "0.75rem",
            }}
          >
            Choose how you want to continue.
          </h1>
          <p
            style={{
              color: "var(--text-secondary)",
              maxWidth: "640px",
              margin: "0 auto",
              fontSize: "1rem",
            }}
          >
            A premium productivity workspace designed to help you plan, focus,
            and grow with clarity.
          </p>
        </motion.div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "1.25rem",
          }}
        >
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.title}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{
                  y: -4,
                  scale: 1.01,
                  boxShadow: "0 20px 40px rgba(0,0,0,0.18)",
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(card.path)}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "24px",
                  padding: "1.5rem",
                  textAlign: "left",
                  cursor: "pointer",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: card.accent,
                    opacity: 0.9,
                  }}
                />
                <div style={{ position: "relative", zIndex: 1 }}>
                  <motion.div
                    whileHover={{ rotate: 6, scale: 1.08 }}
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "14px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "rgba(255,255,255,0.12)",
                      marginBottom: "1rem",
                    }}
                  >
                    <Icon size={24} color="var(--text-primary)" />
                  </motion.div>
                  <h2
                    style={{
                      fontSize: "1.2rem",
                      fontWeight: 800,
                      marginBottom: "0.5rem",
                    }}
                  >
                    {card.title}
                  </h2>
                  <p
                    style={{
                      color: "var(--text-secondary)",
                      lineHeight: 1.6,
                      marginBottom: "1rem",
                    }}
                  >
                    {card.description}
                  </p>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      fontWeight: 700,
                      color: "var(--accent-primary)",
                    }}
                  >
                    {card.action} <ArrowRight size={16} />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LoginSelection;
