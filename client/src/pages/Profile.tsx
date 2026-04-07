import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Phone, MapPin, ShieldCheck, User, PhoneCall } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import Navbar from '../components/Navbar';

export default function Profile() {
  const navigate = useNavigate();
  const stored   = JSON.parse(localStorage.getItem('tuckit_user') || '{}');

  const [user, setUser]     = useState(stored);
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({
    mobile_number:      stored.mobile_number      || '',
    address:            stored.address            || '',
    backup_person_name: stored.backup_person_name || '',
    backup_person_phone:stored.backup_person_phone|| '',
    // aadhaar is read-only once set
  });

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const save = async () => {
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      localStorage.setItem('tuckit_user', JSON.stringify(data.user));
      setUser(data.user);
      toast.success('Profile updated! ✅');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px 11px 44px',
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 10, color: 'var(--text)', fontSize: '0.9rem',
    outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
  };
  const iconStyle: React.CSSProperties = {
    position: 'absolute', left: 14, top: '50%',
    transform: 'translateY(-50%)', color: 'var(--text-dim)', pointerEvents: 'none',
  };

  const field = (label: string, key: string, Icon: any, placeholder: string, type = 'text', textarea = false) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div style={{ position: 'relative' }}>
        <Icon size={16} style={textarea ? { ...iconStyle, top: 16, transform: 'none' } : iconStyle} />
        {textarea ? (
          <textarea style={{ ...inputStyle, height: 80, resize: 'none', paddingTop: 12 }}
            placeholder={placeholder} value={(form as any)[key]}
            onChange={e => set(key, e.target.value)} />
        ) : (
          <input style={inputStyle} type={type} placeholder={placeholder}
            value={(form as any)[key]} onChange={e => set(key, e.target.value)} />
        )}
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar user={user} />

      <main style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px' }}>
        {/* Back button */}
        <motion.button className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }}
          onClick={() => navigate('/dashboard')} whileTap={{ scale: 0.97 }}>
          <ArrowLeft size={14} /> Back to Dashboard
        </motion.button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          {/* Profile header card */}
          <div className="glass-md" style={{ padding: '28px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%', flexShrink: 0,
              background: user.profile_complete
                ? 'linear-gradient(135deg, #10b981, #059669)'
                : 'linear-gradient(135deg, var(--purple), #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 800, color: '#fff',
              boxShadow: '0 8px 32px rgba(139,92,246,0.3)',
            }}>
              {user.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: '1.5rem', marginBottom: 4 }}>{user.name}</h1>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>{user.email}</p>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '3px 12px', borderRadius: 99, fontSize: '0.75rem', fontWeight: 700,
                background: user.profile_complete ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)',
                color: user.profile_complete ? 'var(--green)' : 'var(--amber)',
                border: `1px solid ${user.profile_complete ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
              }}>
                {user.profile_complete ? '✓ Profile Complete' : '⚠ Profile Incomplete'}
              </span>
            </div>
          </div>

          {/* Section: Contact Info */}
          <div className="glass-md" style={{ padding: '24px', marginBottom: 20 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Phone size={16} color="var(--purple)" /> Contact Information
            </h3>
            {field('Mobile Number', 'mobile_number', Phone, '+91 98765 43210', 'tel')}
            {field('Full Address', 'address', MapPin, 'House No, Street, City, State, PIN', 'text', true)}
          </div>

          {/* Section: Identity (Aadhaar — read-only once set) */}
          <div className="glass-md" style={{ padding: '24px', marginBottom: 20 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={16} color="var(--purple)" /> Identity Verification
            </h3>
            <div className="form-group">
              <label className="form-label">Aadhaar Number
                <span style={{ marginLeft: 8, fontSize: '0.7rem', color: 'var(--text-dim)',
                  padding: '1px 8px', background: 'var(--surface-hi)', borderRadius: 99 }}>
                  {user.aadhaar_number ? 'Locked — cannot be changed' : 'Set once, cannot be changed after'}
                </span>
              </label>
              <div style={{ position: 'relative' }}>
                <ShieldCheck size={16} style={iconStyle} />
                <input
                  style={{
                    ...inputStyle,
                    opacity: user.aadhaar_number ? 0.6 : 1,
                    cursor: user.aadhaar_number ? 'not-allowed' : 'text',
                  }}
                  type="text"
                  placeholder="XXXX XXXX XXXX"
                  value={user.aadhaar_number
                    ? `${user.aadhaar_number.slice(0, 4)} **** ${user.aadhaar_number.slice(-4)}`
                    : ''}
                  disabled={!!user.aadhaar_number}
                  readOnly={!!user.aadhaar_number}
                />
              </div>
              {!user.aadhaar_number && (
                <p style={{ fontSize: '0.73rem', color: 'var(--amber)', marginTop: 6 }}>
                  ⚠ Go to Profile Setup to set your Aadhaar — it can only be set once
                </p>
              )}
            </div>
          </div>

          {/* Section: Emergency Contact */}
          <div className="glass-md" style={{ padding: '24px', marginBottom: 28 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <PhoneCall size={16} color="var(--purple)" /> Emergency Contact
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              This person can collect your belongings if you're unable to reach the locker.
            </p>
            {field('Backup Person\'s Name', 'backup_person_name', User, 'Full Name')}
            {field('Backup Person\'s Phone', 'backup_person_phone', PhoneCall, '+91 98765 43210', 'tel')}
          </div>

          {/* Save button */}
          <motion.button className="btn btn-primary btn-block" style={{ padding: '14px', fontSize: '1rem' }}
            onClick={save} disabled={loading}
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
            {loading
              ? <><span className="spinner" />&nbsp;Saving…</>
              : <><Save size={16} /> Save Profile</>}
          </motion.button>

        </motion.div>
      </main>
    </div>
  );
}
