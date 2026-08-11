import React from "react";
import { motion } from "framer-motion";
import { Check, Trash2, Tag, Flag } from "lucide-react";

export const TaskCard = React.forwardRef(
  ({ task, onToggleComplete, onDelete }, ref) => {
    const categoryColors = {
      Development: {
        bg: "rgba(99, 102, 241, 0.12)",
        text: "#6366f1",
        border: "rgba(99, 102, 241, 0.25)",
      },
      Learning: {
        bg: "rgba(16, 185, 129, 0.12)",
        text: "#10b981",
        border: "rgba(16, 185, 129, 0.25)",
      },
      DevOps: {
        bg: "rgba(245, 158, 11, 0.12)",
        text: "#f59e0b",
        border: "rgba(245, 158, 11, 0.25)",
      },
      Personal: {
        bg: "rgba(236, 72, 153, 0.12)",
        text: "#ec4899",
        border: "rgba(236, 72, 153, 0.25)",
      },
      General: {
        bg: "rgba(148, 163, 184, 0.12)",
        text: "#94a3b8",
        border: "rgba(148, 163, 184, 0.25)",
      },
    };

    const priorityColors = {
      High: { bg: "rgba(239, 68, 68, 0.12)", text: "#ef4444" },
      Medium: { bg: "rgba(245, 158, 11, 0.12)", text: "#f59e0b" },
      Low: { bg: "rgba(59, 130, 246, 0.12)", text: "#3b82f6" },
    };

    const catStyle = categoryColors[task.category] || categoryColors.General;
    const prioStyle = priorityColors[task.priority] || priorityColors.Medium;

    return (
      <motion.div
        ref={ref}
        layout
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92, x: -20 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel"
        style={{
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          opacity: task.completed ? 0.65 : 1,
          transition: "opacity 0.2s ease, border-color 0.2s ease",
        }}
      >
        {/* Left: Custom Animated Checkbox & Task Title */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            flex: 1,
            minWidth: 0,
          }}
        >
          <button
            onClick={() => onToggleComplete(task._id, !task.completed)}
            style={{
              width: "22px",
              height: "22px",
              borderRadius: "6px",
              border: task.completed ? "none" : "2px solid var(--border-color)",
              background: task.completed
                ? "var(--accent-gradient)"
                : "var(--bg-input)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
              transition: "all 0.2s ease",
              boxShadow: task.completed
                ? "0 2px 8px var(--accent-glow)"
                : "none",
            }}
            title={task.completed ? "Mark as incomplete" : "Mark as complete"}
            aria-label={
              task.completed ? "Mark task incomplete" : "Mark task complete"
            }
          >
            {task.completed && (
              <Check size={14} color="#ffffff" strokeWidth={3} />
            )}
          </button>

          <span
            style={{
              fontSize: "0.925rem",
              fontWeight: 500,
              color: "var(--text-primary)",
              textDecoration: task.completed ? "line-through" : "none",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {task.title}
          </span>
        </div>

        {/* Right: Badges & Delete */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexShrink: 0,
          }}
        >
          {/* Category Badge */}
          <span
            style={{
              fontSize: "0.725rem",
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: "6px",
              background: catStyle.bg,
              color: catStyle.text,
              border: `1px solid ${catStyle.border}`,
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <Tag size={11} />
            {task.category}
          </span>

          {/* Priority Badge */}
          <span
            style={{
              fontSize: "0.725rem",
              fontWeight: 700,
              padding: "4px 8px",
              borderRadius: "6px",
              background: prioStyle.bg,
              color: prioStyle.text,
              display: "inline-flex",
              alignItems: "center",
              gap: "3px",
            }}
          >
            <Flag size={11} />
            {task.priority}
          </span>

          {/* Delete Button */}
          <button
            onClick={() => onDelete(task._id)}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
              padding: "6px",
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--danger)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--text-muted)")
            }
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </motion.div>
    );
  },
);

TaskCard.displayName = "TaskCard";

export default TaskCard;
