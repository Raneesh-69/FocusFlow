import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Target,
  Clock3,
  Sparkles,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { api } from "../services/api";
import { useToast } from "../components/Toast";

const Analytics = () => {
  const { addToast } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getAnalytics();
        setAnalytics(res);
      } catch (err) {
        addToast(err.message || "Unable to load analytics", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [addToast]);

  const chartData = useMemo(() => analytics?.weekly || [], [analytics]);
  const categoryData = useMemo(() => {
    if (!analytics?.categoryStats) return [];
    return Object.entries(analytics.categoryStats).map(([name, value]) => ({
      name,
      value,
    }));
  }, [analytics]);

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
          <BarChart3 size={14} /> Productivity overview
        </div>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800 }}>Analytics</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "0.35rem" }}>
          Track your focus, completion rate, and weekly momentum.
        </p>
      </section>

      {loading ? (
        <div
          className="glass-panel"
          style={{ padding: "24px", borderRadius: "20px" }}
        >
          Loading analytics…
        </div>
      ) : (
        <>
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
            }}
          >
            <div className="glass-panel" style={{ padding: "18px" }}>
              <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                Completed tasks
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
                {analytics?.completedTasks ?? 0}
              </div>
            </div>
            <div className="glass-panel" style={{ padding: "18px" }}>
              <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                Active tasks
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
                {analytics?.inProgressTasks ?? 0}
              </div>
            </div>
            <div className="glass-panel" style={{ padding: "18px" }}>
              <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                Completion percentage
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
                {analytics?.completionRate ?? 0}%
              </div>
            </div>
            <div className="glass-panel" style={{ padding: "18px" }}>
              <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                Productivity score
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
                {analytics?.momentumScore ?? 0}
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
            <div
              className="glass-panel"
              style={{ padding: "20px", borderRadius: "20px" }}
            >
              <div style={{ fontWeight: 700, marginBottom: "12px" }}>
                Weekly productivity chart
              </div>
              <div style={{ width: "100%", height: "260px" }}>
                <ResponsiveContainer>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="analyticsGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6366f1"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="100%"
                          stopColor="#6366f1"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border-color)"
                      vertical={false}
                    />
                    <XAxis dataKey="day" stroke="var(--text-muted)" />
                    <YAxis stroke="var(--text-muted)" allowDecimals={false} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="completed"
                      stroke="#6366f1"
                      strokeWidth={3}
                      fill="url(#analyticsGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div
              className="glass-panel"
              style={{ padding: "20px", borderRadius: "20px" }}
            >
              <div style={{ fontWeight: 700, marginBottom: "12px" }}>
                Category breakdown
              </div>
              <div style={{ width: "100%", height: "260px" }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      <Cell fill="#6366f1" />
                      <Cell fill="#10b981" />
                      <Cell fill="#8b5cf6" />
                      <Cell fill="#f59e0b" />
                      <Cell fill="#3b82f6" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section
            className="glass-panel"
            style={{ padding: "20px", borderRadius: "20px" }}
          >
            <div style={{ fontWeight: 700, marginBottom: "12px" }}>
              Productivity insights
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "0.8rem",
              }}
            >
              <div
                style={{
                  padding: "14px",
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.35rem",
                  }}
                >
                  <TrendingUp size={16} color="var(--accent-primary)" />{" "}
                  <strong>Momentum</strong>
                </div>
                <div
                  style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}
                >
                  Your momentum score reflects how steadily you are completing
                  tasks.
                </div>
              </div>
              <div
                style={{
                  padding: "14px",
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.35rem",
                  }}
                >
                  <Target size={16} color="var(--accent-primary)" />{" "}
                  <strong>Completion</strong>
                </div>
                <div
                  style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}
                >
                  The completion rate shows how much of your plan is turning
                  into finished work.
                </div>
              </div>
              <div
                style={{
                  padding: "14px",
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.35rem",
                  }}
                >
                  <Layers size={16} color="var(--accent-primary)" />{" "}
                  <strong>Focus areas</strong>
                </div>
                <div
                  style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}
                >
                  Category data highlights where your effort is concentrating
                  most.
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </motion.div>
  );
};

export default Analytics;
