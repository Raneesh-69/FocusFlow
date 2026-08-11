import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useToast } from "../../components/Toast";
import { api } from "../../services/api";
import {
  Users,
  ShieldCheck,
  UserX,
  Activity,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  LayoutGrid,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts";

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div
    className="glass-panel"
    style={{
      padding: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      minHeight: "132px",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
        {label}
      </span>
      <div
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: accent,
          color: "#fff",
        }}
      >
        <Icon size={18} />
      </div>
    </div>
    <div style={{ fontSize: "1.7rem", fontWeight: 800 }}>{value}</div>
  </div>
);

const AdminDashboard = () => {
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [growth, setGrowth] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, growthRes] = await Promise.all([
          api.getAdminStats(),
          api.getAdminGrowth(),
        ]);
        setStats(statsRes);
        setGrowth(growthRes);
      } catch (err) {
        addToast(err.message || "Unable to load admin dashboard", "error");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [addToast]);

  const chartData = useMemo(() => {
    return growth.length ? growth : [];
  }, [growth]);

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="glass-panel"
            style={{ height: "120px", borderRadius: "20px" }}
          />
        ))}
      </div>
    );
  }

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
          padding: "24px",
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
            <Sparkles size={14} /> Control Center Overview
          </div>
          <h1
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              marginBottom: "0.4rem",
            }}
          >
            Admin dashboard
          </h1>
          <p style={{ color: "var(--text-secondary)", maxWidth: "720px" }}>
            Monitor users, activity, and task health from a single premium
            workspace.
          </p>
        </div>
        <div
          className="glass-panel"
          style={{
            padding: "14px 16px",
            borderRadius: "16px",
            minWidth: "180px",
          }}
        >
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Completion rate
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
            {stats?.completionRate ?? 0}%
          </div>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        <StatCard
          icon={Users}
          label="Total Users"
          value={stats?.totalUsers ?? 0}
          accent="linear-gradient(135deg, #818cf8, #6366f1)"
        />
        <StatCard
          icon={CheckCircle2}
          label="Active Users"
          value={stats?.activeUsers ?? 0}
          accent="linear-gradient(135deg, #34d399, #10b981)"
        />
        <StatCard
          icon={UserX}
          label="Disabled Users"
          value={stats?.disabledUsers ?? 0}
          accent="linear-gradient(135deg, #f59e0b, #f97316)"
        />
        <StatCard
          icon={ShieldCheck}
          label="Admin Users"
          value={stats?.adminUsers ?? 0}
          accent="linear-gradient(135deg, #a78bfa, #8b5cf6)"
        />
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1rem",
        }}
      >
        <div
          className="glass-panel"
          style={{
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontWeight: 700 }}>New Users</div>
            <TrendingUp size={18} color="var(--accent-primary)" />
          </div>
          <div style={{ fontSize: "1.7rem", fontWeight: 800 }}>
            {stats?.newUsersToday ?? 0}
          </div>
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Joined today
          </div>
        </div>
        <div
          className="glass-panel"
          style={{
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontWeight: 700 }}>Tasks</div>
            <LayoutGrid size={18} color="var(--accent-primary)" />
          </div>
          <div style={{ fontSize: "1.7rem", fontWeight: 800 }}>
            {stats?.totalTasks ?? 0}
          </div>
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            {stats?.completedTasks ?? 0} completed
          </div>
        </div>
        <div
          className="glass-panel"
          style={{
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontWeight: 700 }}>Recent Activity</div>
            <Activity size={18} color="var(--accent-primary)" />
          </div>
          <div style={{ fontSize: "1.7rem", fontWeight: 800 }}>
            {stats?.normalUsers ?? 0}
          </div>
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Normal users
          </div>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "1.3fr 0.9fr",
          gap: "1rem",
        }}
      >
        <div
          className="glass-panel"
          style={{ padding: "20px", borderRadius: "20px" }}
        >
          <div style={{ fontWeight: 700, marginBottom: "12px" }}>
            User growth
          </div>
          <div style={{ width: "100%", height: "260px" }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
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
        <div
          className="glass-panel"
          style={{ padding: "20px", borderRadius: "20px" }}
        >
          <div style={{ fontWeight: 700, marginBottom: "12px" }}>
            Task statistics
          </div>
          <div style={{ width: "100%", height: "260px" }}>
            <ResponsiveContainer>
              <BarChart
                data={
                  chartData.length
                    ? [
                        {
                          name: "Tasks",
                          completed: stats?.completedTasks ?? 0,
                          active:
                            (stats?.totalTasks ?? 0) -
                            (stats?.completedTasks ?? 0),
                        },
                      ]
                    : []
                }
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-color)"
                  vertical={false}
                />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip />
                <Bar dataKey="completed" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="active" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default AdminDashboard;
