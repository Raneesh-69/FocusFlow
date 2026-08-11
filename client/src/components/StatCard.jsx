import React from 'react';
import { motion } from 'framer-motion';

export const StatCard = ({ icon: Icon, label, value, description, color = 'indigo', delay = 0 }) => {
  const colorMap = {
    indigo: {
      bg: 'rgba(99, 102, 241, 0.12)',
      text: '#6366f1',
      border: 'rgba(99, 102, 241, 0.25)'
    },
    emerald: {
      bg: 'rgba(16, 185, 129, 0.12)',
      text: '#10b981',
      border: 'rgba(16, 185, 129, 0.25)'
    },
    amber: {
      bg: 'rgba(245, 158, 11, 0.12)',
      text: '#f59e0b',
      border: 'rgba(245, 158, 11, 0.25)'
    },
    purple: {
      bg: 'rgba(139, 92, 246, 0.12)',
      text: '#8b5cf6',
      border: 'rgba(139, 92, 246, 0.25)'
    }
  };

  const styleConfig = colorMap[color] || colorMap.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: delay * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="glass-panel"
      style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '10px',
            background: styleConfig.bg,
            border: `1px solid ${styleConfig.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: styleConfig.text
          }}
        >
          {Icon && <Icon size={18} />}
        </div>
      </div>

      <div>
        <div
          style={{
            fontSize: '1.85rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
            color: 'var(--text-primary)'
          }}
        >
          {value}
        </div>
        {description && (
          <div
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              marginTop: '6px',
              fontWeight: 500
            }}
          >
            {description}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
