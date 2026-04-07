import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Zap } from 'lucide-react';
import { Booking } from '../types';

interface Props {
  booking: Booking & { locker_code: string };
  penaltyAmount: number;
  onPay: () => void;
  onClose: () => void;
  loading: boolean;
}

export default function PenaltyModal({ booking, penaltyAmount, onPay, onClose, loading }: Props) {
  const expiry = new Date(booking.expiry_time);
  const overstayMs = Date.now() - expiry.getTime();
  const overstayHours = Math.ceil(overstayMs / (1000 * 60 * 60));

  return (
    <AnimatePresence>
      <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <motion.div className="modal-box"
          initial={{ opacity: 0, scale: 0.88, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 40 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        >
          <button className="modal-close" onClick={onClose}><X size={16} /></button>

          <div className="text-center" style={{ marginBottom: 24 }}>
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              style={{ width: 64, height: 64, borderRadius: 18,
                background: 'var(--red-dim)', border: '1px solid #fca5a5',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}
            >
              <AlertTriangle size={32} color="var(--red)" />
            </motion.div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: 6, color: 'var(--red)' }}>Overstay Detected!</h3>
            <p style={{ fontSize: '0.85rem' }}>Your locker time has expired. Pay the penalty to retrieve your items.</p>
          </div>

          <div style={{ background: 'var(--red-dim)', border: '1px solid #fca5a5',
            borderRadius: 12, padding: 16, marginBottom: 20 }}>
            {[
              ['Locker',       booking.locker_code],
              ['Expired at',   expiry.toLocaleString()],
              ['Overstay',     `${overstayHours} hour${overstayHours !== 1 ? 's' : ''}`],
              ['Penalty Rate', '₹30 / hour'],
              ['Total Penalty',`₹${penaltyAmount}`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0',
                borderBottom: '1px solid rgba(239,68,68,0.15)' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{k}</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 600,
                  color: k === 'Total Penalty' ? 'var(--red)' : 'var(--text)' }}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{ padding: '10px 14px', background: 'var(--amber-dim)',
            border: '1px solid #fde68a', borderRadius: 10,
            fontSize: '0.78rem', color: '#92400e', marginBottom: 20 }}>
            ⚠️ After paying, only <strong>full pickup</strong> is allowed — partial pickup is disabled.
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <motion.button className="btn btn-red" onClick={onPay}
              disabled={loading} style={{ flex: 2 }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              {loading
                ? <><span className="spinner" />&nbsp;Processing…</>
                : <><Zap size={16} />Pay Penalty ₹{penaltyAmount}</>}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
