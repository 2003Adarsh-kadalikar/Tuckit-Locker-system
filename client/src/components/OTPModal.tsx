import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail } from 'lucide-react';

interface Props {
  onVerify: (code: string) => void;
  onClose: () => void;
  onResend: () => void;
  loading: boolean;
}

export default function OTPModal({ onVerify, onClose, onResend, loading }: Props) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const vals   = useRef<string[]>(Array(6).fill(''));

  useEffect(() => { inputs.current[0]?.focus(); }, []);

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    const { key, target } = e;
    const el = target as HTMLInputElement;
    if (key === 'Backspace') {
      if (!el.value && idx > 0) inputs.current[idx - 1]?.focus();
    } else if (/^\d$/.test(key)) {
      e.preventDefault();
      vals.current[idx] = key;
      el.value = key;
      if (idx < 5) inputs.current[idx + 1]?.focus();
      else checkSubmit();
    }
  };

  const checkSubmit = () => {
    const code = vals.current.join('');
    if (code.length === 6) onVerify(code);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    text.split('').forEach((ch, i) => {
      vals.current[i] = ch;
      if (inputs.current[i]) inputs.current[i]!.value = ch;
    });
    inputs.current[Math.min(text.length, 5)]?.focus();
    if (text.length === 6) onVerify(text);
  };

  return (
    <AnimatePresence>
      <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <motion.div className="modal-box"
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        >
          <button className="modal-close" onClick={onClose}><X size={16} /></button>

          <div className="text-center" style={{ marginBottom: 8 }}>
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              style={{ fontSize: 48, marginBottom: 12 }}
            >🔑</motion.div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: 8 }}>Enter OTP</h3>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
              A 6-digit OTP has been sent to your registered email address.
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 12,
              padding: '8px 14px', background: 'var(--purple-dim)',
              border: '1px solid var(--border-hi)', borderRadius: 10 }}>
              <Mail size={14} color="var(--purple)" />
              <span style={{ fontSize: '0.8rem', color: 'var(--purple)', fontWeight: 600 }}>
                Check your inbox — expires in 5 minutes
              </span>
            </div>
          </div>

          <div className="otp-grid" onPaste={handlePaste}>
            {Array(6).fill(null).map((_, i) => (
              <motion.input
                key={i}
                ref={el => { inputs.current[i] = el; }}
                className="otp-cell"
                type="text" inputMode="numeric" maxLength={1}
                onKeyDown={e => handleKey(e, i)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            <motion.button className="btn btn-primary btn-block" onClick={checkSubmit} disabled={loading}
              whileTap={{ scale: 0.98 }}>
              {loading ? <><span className="spinner" />&nbsp;Verifying…</> : '🔓 Verify & Open Locker'}
            </motion.button>
            <button className="btn btn-ghost btn-block" onClick={onResend} disabled={loading}
              style={{ fontSize: '0.82rem' }}>
              Didn't receive? Resend OTP
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
