import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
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
  return { score, label: labels[score] ?? '', color: colors[score] ?? '' };
}

function extractError(err: any): string {
  const data = err?.response?.data;
  if (!data) return 'Network error — check your connection';
  if (data.message) return data.message;
  if (data.details?.length) return data.details[0];
  if (data.error) return data.error;
  if (typeof data === 'string') return data;
  return 'Signup failed. Please try again.';
}

const CRITERIA = [
  { re: /.{8,}/,                         label: 'At least 8 characters' },
  { re: /[A-Z]/,                          label: '1 uppercase letter' },
  { re: /[a-z]/,                          label: '1 lowercase letter' },
  { re: /\d/,                             label: '1 number' },
  { re: /[@$!%*?&_#^()\-+=]/,           label: '1 special character (@$!%*?&…)' },
];

export default function Signup() {
  const [form, setForm]         = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState(false);
  const navigate = useNavigate();

  const strength = getStrength(form.password);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', form);
      setSuccess(true);
      localStorage.setItem('tuckit_token', data.token);
      localStorage.setItem('tuckit_user', JSON.stringify(data.user));
      toast.success(`Welcome, ${data.user.name.split(' ')[0]}! Let's set up your profile 🎉`);
      setTimeout(() => navigate('/profile-setup'), 800);
    } catch (err: any) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const iconStyle: React.CSSProperties = {
    position: 'absolute', left: 12, top: '50%',
    transform: 'translateY(-50%)', color: 'var(--text-dim)',
    pointerEvents: 'none',
  };

  return (
    <div className="auth-page">
      <motion.div className="auth-card"
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}>

        <div className="auth-brand">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div key="success" initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}>
                <CheckCircle size={56} color="var(--green)" style={{ margin: '0 auto 12px' }} />
              </motion.div>
            ) : (
              <motion.div key="icon" className="auth-brand-icon">🔒</motion.div>
            )}
          </AnimatePresence>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>
            {success ? 'Account created!' : 'Create account'}
          </h1>
          <p style={{ fontSize: '0.88rem' }}>
            {success ? 'Redirecting to dashboard…' : 'Start managing your smart lockers today'}
          </p>
        </div>

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div className="error-banner"
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {!success && (
          <form onSubmit={submit}>
            {/* Name */}
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={iconStyle} />
                <input className="input" type="text" placeholder="John Doe" required minLength={2} maxLength={50}
                  value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); setError(''); }}
                  style={{ paddingLeft: 38 }} />
              </div>
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={iconStyle} />
                <input className="input" type="email" placeholder="you@example.com" required
                  value={form.email} onChange={e => { setForm({ ...form, email: e.target.value }); setError(''); }}
                  style={{ paddingLeft: 38 }} />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={iconStyle} />
                <input className="input" type={showPass ? 'text' : 'password'}
                  placeholder="Min 8 chars, include uppercase, number & symbol" required
                  value={form.password} onChange={e => { setForm({ ...form, password: e.target.value }); setError(''); }}
                  style={{ paddingLeft: 38, paddingRight: 42 }} />
                <button type="button" className="show-pass-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Strength bar */}
              {form.password.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  style={{ marginTop: 10 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                    {[1,2,3,4,5].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 4, borderRadius: 99,
                        background: i <= strength.score ? strength.color : 'var(--border)',
                        transition: 'background 0.3s'
                      }} />
                    ))}
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: strength.color,
                      whiteSpace: 'nowrap', lineHeight: '4px' }}>
                      {strength.label}
                    </span>
                  </div>
                  {/* Criteria checklist */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 8px' }}>
                    {CRITERIA.map(c => {
                      const ok = c.re.test(form.password);
                      return (
                        <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 5,
                          fontSize: '0.71rem', color: ok ? 'var(--green)' : 'var(--text-dim)' }}>
                          <CheckCircle size={10} style={{ opacity: ok ? 1 : 0.3 }} />
                          <span>{c.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>

            <motion.button type="submit" className="btn btn-primary btn-block"
              style={{ padding: '13px', marginTop: 8 }}
              disabled={loading || strength.score < 4}
              whileTap={{ scale: 0.98 }}>
              {loading
                ? <><span className="spinner" />&nbsp;Creating account…</>
                : strength.score < 4 && form.password.length > 0
                ? '🔑 Make password stronger to continue'
                : '🚀 Create Account'}
            </motion.button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.85rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--purple)', fontWeight: 600 }}>Sign in →</Link>
        </p>
      </motion.div>
    </div>
  );
}
