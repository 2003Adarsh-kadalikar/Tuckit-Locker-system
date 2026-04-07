import { motion } from 'framer-motion';
import { MapPin, Clock, IndianRupee } from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import { Locker } from '../types';

const STATUS_META = {
  available: { dot: 'green',  badge: 'badge-available', label: 'Available', emoji: '🟢' },
  acquired:  { dot: 'purple', badge: 'badge-acquired',  label: 'Acquired',  emoji: '🔵' },
  occupied:  { dot: 'purple', badge: 'badge-occupied',  label: 'Occupied',  emoji: '⚫' },
  overdue:   { dot: 'red',    badge: 'badge-overdue',   label: 'Overdue',   emoji: '🔴' },
  open:      { dot: 'cyan',   badge: 'badge-open',      label: 'Open',      emoji: '🔓' },
} as const;

interface Props {
  locker: Locker;
  isMine: boolean;
  onAction: ((l: Locker) => void) | null;
  idx: number;
}

export default function LockerCard({ locker, isMine, onAction, idx }: Props) {
  const isOpen   = isMine && locker.is_open === true;
  const statusKey = isOpen ? 'open' : (locker.status as keyof typeof STATUS_META);
  const meta     = STATUS_META[statusKey] ?? STATUS_META.available;

  // ── BUG FIX: show Open button for 'partial' status too ──
  const canOpen = isMine && !isOpen &&
    (locker.booking_status === 'active' || locker.booking_status === 'partial');

  const actionLabel = () => {
    if (locker.status === 'available') return '🔒 Acquire Locker';
    if (isOpen) return '📦 Pickup / Close';
    if (locker.status === 'overdue' && isMine) return '⚠ Pay Penalty & Open';
    if (canOpen) return '🔑 Open Locker';
    return null;
  };

  const btnClass = () => {
    if (locker.status === 'available') return 'btn-primary';
    if (isOpen) return 'btn-ghost';
    if (locker.status === 'overdue') return 'btn-red';
    if (canOpen) return 'btn-cyan';
    return 'btn-ghost';
  };

  return (
    <motion.div
      className={`locker-card ${isOpen ? 'open' : locker.status}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05, duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      layout
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: '1.05rem' }}>
              {locker.locker_code}
            </span>
            {isOpen && (
              <motion.span
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--cyan)',
                  background: 'var(--cyan-dim)', border: '1px solid #a5f3fc',
                  borderRadius: 6, padding: '2px 8px' }}
              >UNLOCKED</motion.span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-dim)', fontSize: '0.77rem' }}>
            <MapPin size={11} />{locker.location}
          </div>
        </div>
        <span className={`badge ${meta.badge}`}>
          <span className={`pulse-dot ${meta.dot}`} />
          {meta.label}
        </span>
      </div>

      {/* Booking info */}
      {locker.booking_id && (
        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)',
          borderRadius: 10, padding: '10px 12px', marginBottom: 14, display: 'flex',
          flexDirection: 'column', gap: 7 }}>

          {isMine && locker.expiry_time && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={11} /> Time left
              </span>
              <CountdownTimer expiryTime={locker.expiry_time} />
            </div>
          )}

          {!isMine && locker.booked_by_name && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>In use by</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                {locker.booked_by_name.split(' ')[0]}
              </span>
            </div>
          )}

          {isMine && locker.amount_paid != null && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <IndianRupee size={11} /> Paid
              </span>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green)' }}>
                ₹{locker.amount_paid}
              </span>
            </div>
          )}

          {(locker.penalty_amount ?? 0) > 0 && isMine && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '5px 8px', background: 'var(--red-dim)', borderRadius: 7,
              border: '1px solid #fca5a5' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--red)' }}>⚠ Penalty</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--red)' }}>
                ₹{locker.penalty_amount}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Action */}
      {onAction && actionLabel() && (
        <motion.button
          className={`btn btn-sm btn-block ${btnClass()}`}
          onClick={() => onAction(locker)}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          style={{ marginTop: 4 }}
        >
          {actionLabel()}
        </motion.button>
      )}
    </motion.div>
  );
}
