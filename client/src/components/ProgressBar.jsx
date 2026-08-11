import React from 'react';
import { motion } from 'framer-motion';

export const ProgressBar = ({ completed = 0, total = 0 }) => {
  const percentage = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Daily Progress
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
            ({percentage}% target reached)
          </span>
        </div>
        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
          {completed} / {total} completed
        </span>
      </div>

      {/* Progress Track */}
      <div
        style={{
          width: '100%',
          height: '10px',
          borderRadius: '20px',
          background: 'var(--bg-tertiary)',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{
            height: '100%',
            background: 'var(--accent-gradient)',
            borderRadius: '20px',
            boxShadow: '0 0 12px var(--accent-glow)'
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
