import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useToast } from "../../components/Toast";
import { api } from "../../services/api";
import { Activity, ShieldCheck } from "lucide-react";

const AdminActivity = () => {
  const { addToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getAdminActivity();
        setLogs(res || []);
      } catch (err) {
        addToast(err.message || "Unable to load activity", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [addToast]);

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
          <Activity size={14} /> Security audit
        </div>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800 }}>
          Recent admin activity
        </h1>
      </section>

      <section
        className="glass-panel"
        style={{ borderRadius: "24px", padding: "18px" }}
      >
        {loading ? (
          <div style={{ color: "var(--text-secondary)" }}>
            Loading activity…
          </div>
        ) : logs.length === 0 ? (
          <div style={{ color: "var(--text-secondary)" }}>
            No recent activity
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}
          >
            {logs.map((log) => (
              <div
                key={log._id}
                style={{
                  border: "1px solid var(--border-color)",
                  borderRadius: "16px",
                  padding: "0.85rem 1rem",
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "1rem",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.6rem",
                    }}
                  >
                    <ShieldCheck size={16} color="var(--accent-primary)" />
                    <strong>{log.action}</strong>
                  </div>
                  <div
                    style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}
                  >
                    {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
                <div
                  style={{
                    marginTop: "0.3rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  {log.details || "Administrative activity"}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
};

export default AdminActivity;
