import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { User } from '../types';

interface NavbarProps { user: User; }

export default function Navbar({ user }: NavbarProps) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('tuckit_token');
    localStorage.removeItem('tuckit_user');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            style={{ fontSize: 22 }}
          >🔐</motion.div>
          <span>Tuckit</span>
          <span style={{
            fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px',
            background: 'var(--purple-dim)', color: 'var(--purple)',
            borderRadius: 99, border: '1px solid var(--border-hi)'
          }}>SMART LOCKERS</span>
        </div>

        <div className="navbar-right">
          {/* Clickable user chip → profile page */}
          <motion.button
            onClick={() => navigate('/profile')}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 12px', background: 'var(--bg)',
              border: '1px solid var(--border)', borderRadius: 10,
              cursor: 'pointer',
            }}
            whileHover={{ scale: 1.02, borderColor: 'var(--purple)' } as any}
            whileTap={{ scale: 0.98 }}
            title="View Profile"
          >
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: user.profile_complete
                ? 'linear-gradient(135deg, #10b981, #059669)'
                : 'linear-gradient(135deg, var(--purple), #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: '0.8rem'
            }}>
              {user.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>
                {user.name?.split(' ')[0]}
              </span>
              <span style={{ fontSize: '0.7rem', color: user.profile_complete ? 'var(--green)' : 'var(--amber)' }}>
                {user.profile_complete ? '✓ Profile complete' : 'Complete profile →'}
              </span>
            </div>
          </motion.button>

          <motion.button
            className="btn btn-ghost btn-sm" onClick={logout}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          >
            <LogOut size={14} /> Logout
          </motion.button>
        </div>
      </div>
    </nav>
  );
}
