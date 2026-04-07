import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MapPin, ShieldCheck, User, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';

const STEPS = [
  { id: 1, title: 'Contact Info',     icon: '📱', desc: 'Your mobile number and address' },
  { id: 2, title: 'Identity Verify',  icon: '🪪', desc: 'Aadhaar for security verification' },
  { id: 3, title: 'Emergency Contact',icon: '🆘', desc: 'Someone who can collect your items' },
];

export default function ProfileSetup() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('tuckit_user') || '{}');

  const [step, setStep]       = useState(0); // 0-indexed
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({
    mobile_number: '',
    address: '',
    aadhaar_number: '',
    backup_person_name: '',
    backup_person_phone: '',
  });

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const saveAndFinish = async () => {
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      localStorage.setItem('tuckit_user', JSON.stringify(data.user));
      toast.success('Profile saved! Welcome to Tuckit 🎉');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to save profile. You can update it later.');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const skip = () => {
    toast('Profile skipped — you can complete it anytime from the navbar.', { icon: 'ℹ️' });
    navigate('/dashboard');
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px 12px 44px',
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 10, color: 'var(--text)', fontSize: '0.92rem',
    outline: 'none', boxSizing: 'border-box',
  };
  const iconStyle: React.CSSProperties = {
    position: 'absolute', left: 14, top: '50%',
    transform: 'translateY(-50%)', color: 'var(--text-dim)', pointerEvents: 'none',
  };

  return (
    <div className="auth-page" style={{ minHeight: '100vh' }}>
      <motion.div
        className="auth-card"
        style={{ maxWidth: 480, width: '100%' }}
        initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Header */}
        <div className="auth-brand" style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>👤</div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: 4 }}>Complete Your Profile</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Hi {user.name?.split(' ')[0]}! This helps us keep your belongings safe.
          </p>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={{ flex: 1 }}>
              <div style={{
                height: 4, borderRadius: 99,
                background: i <= step ? 'var(--purple)' : 'var(--border)',
                transition: 'background 0.4s',
              }} />
              <div style={{
                fontSize: '0.68rem', marginTop: 6, fontWeight: i === step ? 700 : 400,
                color: i === step ? 'var(--purple)' : 'var(--text-dim)', textAlign: 'center',
              }}>{s.icon} {s.title}</div>
            </div>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="step0"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 18 }}>
                📱 Used for locker alerts and emergency pickup coordination
              </p>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={iconStyle} />
                  <input style={inputStyle} type="tel" placeholder="+91 98765 43210"
                    value={form.mobile_number} onChange={e => set('mobile_number', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Full Address</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} style={{ ...iconStyle, top: 18 }} />
                  <textarea style={{ ...inputStyle, paddingTop: 12, paddingBottom: 12, height: 80, resize: 'none' }}
                    placeholder="House No, Street, City, State, PIN"
                    value={form.address} onChange={e => set('address', e.target.value)} />
                </div>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step1"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div style={{
                padding: '12px 14px', background: 'rgba(139,92,246,0.08)',
                border: '1px solid rgba(139,92,246,0.25)', borderRadius: 10, marginBottom: 18
              }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <ShieldCheck size={18} color="var(--purple)" style={{ marginTop: 1, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--purple)', marginBottom: 2 }}>
                      Security Verification
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Your Aadhaar number is used only for identity verification. It cannot be changed after saving.
                    </div>
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Aadhaar Number</label>
                <div style={{ position: 'relative' }}>
                  <ShieldCheck size={16} style={iconStyle} />
                  <input style={inputStyle} type="text" placeholder="XXXX XXXX XXXX"
                    maxLength={14}
                    value={form.aadhaar_number}
                    onChange={e => {
                      // Auto-format as XXXX XXXX XXXX
                      const raw = e.target.value.replace(/\D/g, '').slice(0, 12);
                      const fmt = raw.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
                      set('aadhaar_number', fmt);
                    }} />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 18 }}>
                🆘 This person can collect your belongings if you're unable to do so.
              </p>
              <div className="form-group">
                <label className="form-label">Backup Person's Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={iconStyle} />
                  <input style={inputStyle} type="text" placeholder="Full Name"
                    value={form.backup_person_name} onChange={e => set('backup_person_name', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Backup Person's Phone</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={iconStyle} />
                  <input style={inputStyle} type="tel" placeholder="+91 98765 43210"
                    value={form.backup_person_phone} onChange={e => set('backup_person_phone', e.target.value)} />
                </div>
              </div>

              <div style={{
                padding: '12px 14px', background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.25)', borderRadius: 10, marginTop: 8
              }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--green)' }}>
                  ✅ Your data is secured and only used for locker access coordination.
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation buttons */}
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          {step > 0 ? (
            <motion.button className="btn btn-ghost" style={{ flex: 1 }}
              onClick={() => setStep(s => s - 1)} whileTap={{ scale: 0.97 }}>
              <ArrowLeft size={14} /> Back
            </motion.button>
          ) : (
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={skip}>
              Skip for now
            </button>
          )}

          {step < 2 ? (
            <motion.button className="btn btn-primary" style={{ flex: 2 }}
              onClick={() => setStep(s => s + 1)} whileTap={{ scale: 0.97 }}>
              Next <ArrowRight size={14} />
            </motion.button>
          ) : (
            <motion.button className="btn btn-primary" style={{ flex: 2 }}
              onClick={saveAndFinish} disabled={loading} whileTap={{ scale: 0.97 }}>
              {loading
                ? <><span className="spinner" />&nbsp;Saving…</>
                : <><CheckCircle size={14} /> Save &amp; Go to Dashboard</>}
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
