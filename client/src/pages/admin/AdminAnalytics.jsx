import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useToast } from "../../components/Toast";
import { api } from "../../services/api";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts";
import {
  BarChart3,
  TrendingUp,
  Users,
  CheckCircle2,
  Clock3,
  Sparkles,
} from "lucide-react";

const AdminAnalytics = () => {
  const { addToast } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getAdminAnalytics();
        setAnalytics(res);
      } catch (err) {
        addToast(err.message || "Unable to load admin analytics", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [addToast]);

  if (loading) {
    return (
      <div
        className="glass-panel"
        style={{ padding: "28px", borderRadius: "24px" }}
      >
        Loading analytics…
      </div>
    );
  }

  const pieData = [
    { name: "Active", value: analytics?.activeUsers ?? 0 },
    { name: "Disabled", value: analytics?.disabledUsers ?? 0 },
    { name: "Admin", value: analytics?.adminUsers ?? 0 },
    { name: "Users", value: analytics?.normalUsers ?? 0 },
  ];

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
          <BarChart3 size={14} /> Platform analytics
        </div>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800 }}>Admin analytics</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "0.35rem" }}>
          Review engagement, task completion, and account distribution.
        </p>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        <div className="glass-panel" style={{ padding: "18px" }}>
          <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
            Users
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
            {analytics?.totalUsers ?? 0}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "18px" }}>
          <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
            Tasks
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
            {analytics?.totalTasks ?? 0}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "18px" }}>
          <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
            Completed
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
            {analytics?.completedTasks ?? 0}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "18px" }}>
          <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
            Completion rate
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
            {analytics?.completionRate ?? 0}%
          </div>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 0.8fr",
          gap: "1rem",
        }}
      >
        <div className="glass-panel" style={{ padding: "20px" }}>
          <div style={{ fontWeight: 700, marginBottom: "12px" }}>
            User growth
          </div>
          <div style={{ width: "100%", height: "260px" }}>
            <ResponsiveContainer>
              <LineChart data={analytics?.growth ?? []}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-color)"
                  vertical={false}
                />
                <XAxis dataKey="date" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#6366f1"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "20px" }}>
          <div style={{ fontWeight: 700, marginBottom: "12px" }}>
            Distribution
          </div>
          <div style={{ width: "100%", height: "260px" }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  <Cell fill="#6366f1" />
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#8b5cf6" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="glass-panel" style={{ padding: "20px" }}>
        <div style={{ fontWeight: 700, marginBottom: "12px" }}>
          Task activity
        </div>
        <div style={{ width: "100%", height: "260px" }}>
          <ResponsiveContainer>
            <BarChart data={analytics?.taskActivity ?? []}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-color)"
                vertical={false}
              />
              <XAxis dataKey="date" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" />
              <Tooltip />
              <Bar dataKey="completed" fill="#10b981" />
              <Bar dataKey="active" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </motion.div>
  );
};

export default AdminAnalytics;
