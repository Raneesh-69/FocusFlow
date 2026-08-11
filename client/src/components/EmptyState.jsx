import React from 'react';
import { motion } from 'framer-motion';
import { Inbox, SearchX, CheckCircle2, Sparkles } from 'lucide-react';

export const EmptyState = ({ type = 'empty', onAction }) => {
  const configs = {
    empty: {
      icon: <Inbox size={40} className="text-indigo-400" />,
      title: 'Your workspace is empty',
      subtitle: 'Create your first task and start making progress.',
      actionText: '+ Create task'
    },
    search: {
      icon: <SearchX size={40} className="text-amber-400" />,
      title: 'No matching tasks',
      subtitle: 'Try a different search term or clear filters.',
      actionText: 'Clear search'
    },
    completed: {
      icon: <CheckCircle2 size={40} className="text-emerald-400" />,
      title: 'No completed tasks yet',
      subtitle: 'Finish a task to see your momentum grow!',
      actionText: null
    }
  };

  const config = configs[type] || configs.empty;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="glass-panel"
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        margin: '16px 0'
      }}
    >
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '20px',
          background: 'var(--bg-tertiary)',
          border: 'var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        {config.icon}
      </div>

      <div style={{ maxWidth: '320px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px', color: 'var(--text-primary)' }}>
          {config.title}
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
          {config.subtitle}
        </p>
      </div>

      {config.actionText && onAction && (
        <button
          onClick={onAction}
          className="btn-primary"
          style={{ marginTop: '8px', fontSize: '0.85rem' }}
        >
          <Sparkles size={16} />
          {config.actionText}
        </button>
      )}
    </motion.div>
  );
};

export default EmptyState;
