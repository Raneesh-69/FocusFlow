import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { api } from "../services/api";
import ProductivityRing from "../components/ProductivityRing";
import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import TaskCard from "../components/TaskCard";
import EmptyState from "../components/EmptyState";
import DashboardSkeleton from "../components/LoadingSkeleton";

// Lucide Icons
import {
  CheckCircle2,
  Clock,
  ListTodo,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Sparkles,
  BarChart3,
  Calendar,
  Layers,
  ArrowRight,
} from "lucide-react";

// Recharts
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export const Dashboard = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  // Tasks & Analytics State
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form State
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("Development");
  const [newTaskPriority, setNewTaskPriority] = useState("Medium");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All"); // 'All' | 'Active' | 'Completed'

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [fetchedTasks, fetchedAnalytics] = await Promise.all([
        api.getTasks(),
        api.getAnalytics(),
      ]);
      setTasks(fetchedTasks);
      setAnalytics(fetchedAnalytics);
    } catch (err) {
      console.error("[Dashboard Fetch Error]", err);
      addToast("Failed to sync workspace data", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Derived Task Metrics
  const totalTasks = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const inProgressTasksCount = totalTasks - completedTasksCount;
  const momentumScore = analytics
    ? analytics.momentumScore
    : totalTasks > 0
      ? Math.round((completedTasksCount / totalTasks) * 100)
      : 0;

  // Create Task Handler
  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) {
      addToast("Please enter a task title", "warning");
      return;
    }

    try {
      setIsSubmitting(true);
      const createdTask = await api.createTask({
        title: newTaskTitle.trim(),
        category: newTaskCategory,
        priority: newTaskPriority,
      });

      setTasks((prev) => [createdTask, ...prev]);
      setNewTaskTitle("");
      addToast("Task added successfully", "success");

      // Refresh analytics in background
      api
        .getAnalytics()
        .then(setAnalytics)
        .catch(() => {});
    } catch (err) {
      console.error("[Create Task Error]", err);
      addToast(err.message || "Failed to add task", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle Task Completion Handler
  const handleToggleComplete = async (id, newCompletedState) => {
    try {
      // Optimistic update
      setTasks((prev) =>
        prev.map((t) =>
          t._id === id ? { ...t, completed: newCompletedState } : t,
        ),
      );

      const updatedTask = await api.updateTask(id, {
        completed: newCompletedState,
      });

      setTasks((prev) => prev.map((t) => (t._id === id ? updatedTask : t)));

      if (newCompletedState) {
        addToast("Task completed 🎉", "success");
      } else {
        addToast("Task marked as active", "info");
      }

      // Refresh analytics
      api
        .getAnalytics()
        .then(setAnalytics)
        .catch(() => {});
    } catch (err) {
      console.error("[Toggle Task Error]", err);
      addToast("Failed to update task status", "error");
      // Revert optimistic update
      fetchData();
    }
  };

  // Delete Task Handler
  const handleDeleteTask = async (id) => {
    try {
      // Optimistic update
      setTasks((prev) => prev.filter((t) => t._id !== id));

      await api.deleteTask(id);
      addToast("Task deleted", "info");

      // Refresh analytics
      api
        .getAnalytics()
        .then(setAnalytics)
        .catch(() => {});
    } catch (err) {
      console.error("[Delete Task Error]", err);
      addToast("Failed to delete task", "error");
      fetchData();
    }
  };

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase().trim());
      if (!matchesSearch) return false;

      if (filterStatus === "Active") return !task.completed;
      if (filterStatus === "Completed") return task.completed;
      return true;
    });
  }, [tasks, searchQuery, filterStatus]);

  // Chart Weekly Data (Fallback to default week structure if no analytics)
  const chartData = useMemo(() => {
    if (analytics && analytics.weekly) {
      return analytics.weekly;
    }
    return [
      { day: "Mon", completed: 0 },
      { day: "Tue", completed: 0 },
      { day: "Wed", completed: 0 },
      { day: "Thu", completed: 0 },
      { day: "Fri", completed: 0 },
      { day: "Sat", completed: 0 },
      { day: "Sun", completed: 0 },
    ];
  }, [analytics]);

  return (
    <div>
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* HERO SECTION */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel hero-section"
            style={{
              padding: "36px 32px",
              display: "grid",
              gridTemplateColumns: "1fr auto",
              alignItems: "center",
              gap: "32px",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  background: "rgba(99, 102, 241, 0.1)",
                  border: "1px solid rgba(99, 102, 241, 0.2)",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "var(--accent-primary)",
                  marginBottom: "1rem",
                }}
              >
                <Sparkles size={14} />
                Welcome back, {user?.name || "Focus Master"}
              </div>
              <h1
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.15,
                  marginBottom: "0.75rem",
                  color: "var(--text-primary)",
                }}
              >
                Turn your plans <br />
                into <span className="gradient-text">progress.</span>
              </h1>
              <p
                style={{
                  fontSize: "1.05rem",
                  color: "var(--text-secondary)",
                  maxWidth: "540px",
                  lineHeight: 1.5,
                }}
              >
                Organize your work, track your momentum, and stay focused on
                what matters most today.
              </p>
            </div>

            {/* HERO PRODUCTIVITY RING */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <ProductivityRing
                completed={completedTasksCount}
                total={totalTasks}
              />
            </div>
          </motion.section>

          {/* STATISTICS CARDS */}
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "16px",
            }}
          >
            <StatCard
              icon={CheckCircle2}
              label="Completed"
              value={completedTasksCount}
              description="Tasks finished so far"
              color="emerald"
              delay={1}
            />
            <StatCard
              icon={Clock}
              label="In Progress"
              value={inProgressTasksCount}
              description="Tasks pending execution"
              color="amber"
              delay={2}
            />
            <StatCard
              icon={ListTodo}
              label="Total Tasks"
              value={totalTasks}
              description="Total tasks created"
              color="indigo"
              delay={3}
            />
            <StatCard
              icon={TrendingUp}
              label="Momentum"
              value={`${momentumScore}%`}
              description="Weekly velocity index"
              color="purple"
              delay={4}
            />
          </section>

          {/* ANALYTICS & DAILY PROGRESS SECTION */}
          <section
            className="analytics-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr",
              gap: "24px",
            }}
          >
            {/* Recharts Productivity Area Chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="glass-panel"
              style={{
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <h2
                    style={{
                      fontSize: "1.2rem",
                      fontWeight: 700,
                      color: "var(--text-primary)",
                    }}
                  >
                    Productivity Momentum
                  </h2>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      padding: "4px 10px",
                      borderRadius: "12px",
                      background: "var(--bg-tertiary)",
                      color: "var(--text-muted)",
                    }}
                  >
                    This Week
                  </span>
                </div>
                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                    marginTop: "4px",
                  }}
                >
                  Your completed tasks throughout the week
                </p>
              </div>

              <div style={{ width: "100%", height: "240px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="areaGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#6366f1"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="95%"
                          stopColor="#6366f1"
                          stopOpacity={0.0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border-color)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      stroke="var(--text-muted)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--text-muted)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-secondary)",
                        borderColor: "var(--border-color)",
                        borderRadius: "10px",
                        color: "var(--text-primary)",
                        fontSize: "0.85rem",
                        boxShadow: "var(--shadow-md)",
                      }}
                      formatter={(val) => [`${val} tasks`, "Completed"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="completed"
                      stroke="#6366f1"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#areaGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Right Column: Daily Progress & Category Breakdown */}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            >
              <ProgressBar completed={completedTasksCount} total={totalTasks} />

              <div
                className="glass-panel"
                style={{
                  padding: "20px",
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                <h3
                  style={{
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Layers size={16} className="text-indigo-400" /> Task
                  Categories
                </h3>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {[
                    "Development",
                    "Learning",
                    "DevOps",
                    "Personal",
                    "General",
                  ].map((cat) => {
                    const count = tasks.filter(
                      (t) => t.category === cat,
                    ).length;
                    const catPerc =
                      totalTasks > 0
                        ? Math.round((count / totalTasks) * 100)
                        : 0;
                    return (
                      <div key={cat} style={{ fontSize: "0.825rem" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: "4px",
                            fontWeight: 500,
                          }}
                        >
                          <span style={{ color: "var(--text-secondary)" }}>
                            {cat}
                          </span>
                          <span
                            style={{
                              color: "var(--text-primary)",
                              fontWeight: 600,
                            }}
                          >
                            {count} ({catPerc}%)
                          </span>
                        </div>
                        <div
                          style={{
                            height: "6px",
                            width: "100%",
                            background: "var(--bg-tertiary)",
                            borderRadius: "10px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${catPerc}%`,
                              background: "var(--accent-primary)",
                              borderRadius: "10px",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* TASK CREATION & LIST SECTION */}
          <section
            style={{ display: "flex", flexDirection: "column", gap: "20px" }}
          >
            {/* Task Creation Form Bar */}
            <div className="glass-panel" style={{ padding: "20px" }}>
              <form
                onSubmit={handleCreateTask}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr auto",
                  gap: "12px",
                  alignItems: "center",
                }}
                className="task-form-grid"
              >
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Enter task name..."
                  className="form-input"
                  required
                />

                <select
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value)}
                  className="form-input"
                >
                  <option value="Development">Development</option>
                  <option value="Learning">Learning</option>
                  <option value="DevOps">DevOps</option>
                  <option value="Personal">Personal</option>
                  <option value="General">General</option>
                </select>

                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value)}
                  className="form-input"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                  style={{ height: "100%", whiteSpace: "nowrap" }}
                >
                  <Plus size={18} />
                  {isSubmitting ? "Adding..." : "Add task"}
                </button>
              </form>
            </div>

            {/* Controls Bar: Search & Filters */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              {/* Search Bar */}
              <div style={{ position: "relative", flex: 1, minWidth: "240px" }}>
                <Search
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
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  className="form-input"
                  style={{ paddingLeft: "40px" }}
                />
              </div>

              {/* Filter Pills */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "var(--bg-secondary)",
                  padding: "4px",
                  borderRadius: "10px",
                  border: "var(--glass-border)",
                }}
              >
                {["All", "Active", "Completed"].map((status) => {
                  const isActive = filterStatus === status;
                  return (
                    <button
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      style={{
                        background: isActive
                          ? "var(--accent-gradient)"
                          : "transparent",
                        color: isActive ? "#ffffff" : "var(--text-secondary)",
                        border: "none",
                        padding: "0.4rem 1rem",
                        borderRadius: "8px",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        boxShadow: isActive
                          ? "0 2px 8px var(--accent-glow)"
                          : "none",
                      }}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tasks Animated List */}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <AnimatePresence mode="popLayout">
                {filteredTasks.length > 0 ? (
                  filteredTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                      onDelete={handleDeleteTask}
                    />
                  ))
                ) : (
                  <EmptyState
                    type={
                      tasks.length === 0
                        ? "empty"
                        : searchQuery.trim() !== ""
                          ? "search"
                          : filterStatus === "Completed"
                            ? "completed"
                            : "empty"
                    }
                    onAction={
                      tasks.length === 0
                        ? () =>
                            document
                              .querySelector(".task-form-grid input")
                              ?.focus()
                        : searchQuery.trim() !== ""
                          ? () => setSearchQuery("")
                          : null
                    }
                  />
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      )}

      {/* Grid Responsive CSS */}
      <style>{`
        @media (max-width: 900px) {
          .hero-section {
            grid-template-columns: 1fr !important;
            text-align: center;
          }
          .hero-section p {
            margin: 0 auto;
          }
          .analytics-grid {
            grid-template-columns: 1fr !important;
          }
          .task-form-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
