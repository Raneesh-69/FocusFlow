import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Command, LayoutDashboard, BarChart3, Settings, Search, Moon, LogOut, PlusCircle } from 'lucide-react';

const commands = [
  { label: 'Create task', icon: PlusCircle, path: '/dashboard', action: 'create' },
  { label: 'Go to Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Go to Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'Go to Settings', icon: Settings, path: '/settings' },
  { label: 'Search tasks', icon: Search, path: '/dashboard' },
  { label: 'Toggle theme', icon: Moon, path: null, action: 'theme' },
  { label: 'Logout', icon: LogOut, path: null, action: 'logout' },
];

const CommandPalette = ({ open, onClose, onToggleTheme, onLogout }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onClose();
      }
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSelect = (command) => {
    if (command.action === 'theme') {
      onToggleTheme();
    } else if (command.action === 'logout') {
      onLogout();
    } else if (command.path) {
      navigate(command.path);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.56)', backdropFilter: 'blur(10px)', zIndex: 200, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '8vh' }} onClick={onClose}>
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.2 }} onClick={(e) => e.stopPropagation()} className="glass-panel" style={{ width: 'min(560px, calc(100vw - 2rem))', borderRadius: '20px', padding: '14px', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', padding: '0.75rem 0.8rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-color)' }}>
              <Command size={16} color="var(--accent-primary)" />
              <span style={{ flex: 1, color: 'var(--text-secondary)' }}>Type a command or search</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Esc</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.7rem' }}>
              {commands.map((command) => {
                const Icon = command.icon;
                return (
                  <button key={command.label} onClick={() => handleSelect(command)} style={{ border: '1px solid transparent', background: 'transparent', color: 'var(--text-primary)', padding: '0.8rem 0.85rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', textAlign: 'left' }}>
                    <Icon size={16} color="var(--accent-primary)" />
                    <span style={{ fontWeight: 600 }}>{command.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
