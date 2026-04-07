import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';

// ── Password strength helper ──────────────────────────────────
function getStrength(pass: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pass.length >= 8) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[a-z]/.test(pass)) score++;
  if (/\d/.test(pass)) score++;
  if (/[@$!%*?&_#^()\-+=]/.test(pass)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
  const colors = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#10b981'];
  return { score, label: labels[score] || '', color: colors[score] || '' };
}

function extractError(err: any): string {
  const data = err?.response?.data;
  if (!data) return 'Network error — check your connection';
  if (data.message) return data.message;
  if (data.error) return data.error;
  if (typeof data === 'string') return data;
  return 'Signup failed. Please try again.';
}

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('tuckit_token', data.token);
      localStorage.setItem('tuckit_user', JSON.stringify(data.user));
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`);
      navigate('/dashboard');
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="auth-brand">
          <div className="auth-brand-icon">🔐</div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>Welcome back</h1>
          <p style={{ fontSize: '0.88rem' }}>Sign in to manage your smart lockers</p>
        </div>

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div className="error-banner"
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}>
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} className="input-icon" />
              <input className="input" type="email" placeholder="you@example.com" required
                value={form.email} onChange={e => { setForm({ ...form, email: e.target.value }); setError(''); }}
                style={{ paddingLeft: 38 }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} className="input-icon" />
              <input className="input" type={showPass ? 'text' : 'password'} placeholder="••••••••" required
                value={form.password} onChange={e => { setForm({ ...form, password: e.target.value }); setError(''); }}
                style={{ paddingLeft: 38, paddingRight: 42 }} />
              <button type="button" className="show-pass-btn" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <motion.button type="submit" className="btn btn-primary btn-block"
            style={{ padding: '13px', marginTop: 8 }} disabled={loading}
            whileTap={{ scale: 0.98 }}>
            {loading ? <><span className="spinner" />&nbsp;Signing in…</> : '🔐 Sign In'}
          </motion.button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.85rem' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--purple)', fontWeight: 600 }}>Create one →</Link>
        </p>
      </motion.div>
    </div>
  );
}
