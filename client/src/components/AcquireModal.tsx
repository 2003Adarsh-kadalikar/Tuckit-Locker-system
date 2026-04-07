import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { Locker, PricingOption, User } from '../types';

const PRICING: PricingOption[] = [
  // ── Test tiers ────────────────────────────────
  { hours: 0.0167, label: '1 Min',   price: 5,   isTest: true } as PricingOption & { isTest?: boolean },
  { hours: 0.0333, label: '2 Min',   price: 8,   isTest: true } as PricingOption & { isTest?: boolean },
  { hours: 0.0833, label: '5 Min',   price: 15,  isTest: true } as PricingOption & { isTest?: boolean },
  // ── Regular tiers ────────────────────────────
  { hours: 1,      label: '1 Hour',  price: 50  },
  { hours: 2,      label: '2 Hours', price: 90  },
  { hours: 4,      label: '4 Hours', price: 160 },
  { hours: 8,      label: '8 Hours', price: 280 },
  { hours: 24,     label: '24 Hours',price: 600 },
];

interface Props {
  locker: Locker;
  user: User;
  onSuccess: (paymentId: string, pricing: PricingOption) => Promise<void>;
  onClose: () => void;
  loading: boolean;
}

export default function AcquireModal({ locker, user, onSuccess, onClose, loading }: Props) {
  const [selected, setSelected] = useState<PricingOption | null>(null);
  const [step, setStep]         = useState<'select' | 'pay'>('select');
  const [paying, setPaying]     = useState(false);

  const openRazorpay = async () => {
    if (!selected) return;
    setPaying(true);
    try {
      // Step 1: create order on backend
      const { data: order } = await api.post('/payment/create-order', {
        amount: selected.price,
        locker_id: locker.id,
        duration_hours: selected.hours,
        type: 'BOOKING',
      });

      // Step 2: open Razorpay checkout
      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: 'Tuckit Smart Lockers',
        description: `Locker ${locker.locker_code} — ${selected.label}`,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#6366f1' },
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          try {
            // Step 3: verify on backend
            const { data: verified } = await api.post('/payment/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              type: 'BOOKING',
            });
            // Step 4: notify parent to acquire locker
            await onSuccess(verified.payment_id, selected!);
          } catch (err: any) {
            toast.error(err.response?.data?.message || 'Payment verification failed');
          } finally {
            setPaying(false); // ✅ always reset paying state
          }
        },
        modal: { ondismiss: () => { setPaying(false); } },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create payment order');
      setPaying(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <motion.div className="modal-box" style={{ maxWidth: 520 }}
          initial={{ opacity: 0, scale: 0.88, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 40 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        >
          <button className="modal-close" onClick={onClose}><X size={16} /></button>

          <AnimatePresence mode="wait">
            {step === 'select' && (
              <motion.div key="select"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                  <span style={{ fontSize: 28 }}>🔒</span>
                  <div>
                    <h3 style={{ fontSize: '1.2rem' }}>Acquire {locker.locker_code}</h3>
                    <p style={{ fontSize: '0.82rem' }}>{locker.location}</p>
                  </div>
                </div>

                <p className="form-label" style={{ marginBottom: 14 }}>Choose Duration</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
                  {PRICING.map(p => {
                    const isTest = (p as any).isTest;
                    return (
                      <motion.button key={p.hours}
                        className={`pricing-card ${selected?.hours === p.hours ? 'selected' : ''}`}
                        onClick={() => setSelected(p)}
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        style={isTest ? { borderColor: 'rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.06)' } : {}}>
                        {isTest && (
                          <div style={{ fontSize: '0.58rem', fontWeight: 800, color: 'var(--amber)',
                            background: 'rgba(245,158,11,0.15)', padding: '1px 6px', borderRadius: 99,
                            marginBottom: 4, display: 'inline-block' }}>⚡ TEST</div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 4 }}>
                          <Clock size={14} color="var(--text-muted)" />
                          <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{p.label}</span>
                        </div>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800,
                          color: isTest ? 'var(--amber)' : 'var(--purple)' }}>₹{p.price}</div>
                      </motion.button>
                    );
                  })}
                </div>

                {selected && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    style={{ padding: '12px 16px', background: 'var(--purple-dim)',
                      border: '1px solid var(--border-hi)', borderRadius: 10,
                      marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Amount to pay</span>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--purple)' }}>₹{selected.price}</span>
                  </motion.div>
                )}

                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
                  <motion.button className="btn btn-primary" onClick={() => selected && setStep('pay')}
                    disabled={!selected} style={{ flex: 2 }}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    Continue to Payment →
                  </motion.button>
                </div>
              </motion.div>
            )}

            {step === 'pay' && (
              <motion.div key="pay"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center" style={{ marginBottom: 28 }}>
                  <div style={{ fontSize: 52, marginBottom: 12 }}>💳</div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Confirm Payment</h3>
                  <div style={{ padding: 20, background: 'var(--bg)', border: '1px solid var(--border)',
                    borderRadius: 14, marginBottom: 20, textAlign: 'left' }}>
                    {[
                      ['Locker',   locker.locker_code],
                      ['Location', locker.location],
                      ['Duration', selected?.label ?? ''],
                      ['Amount',   `₹${selected?.price}`],
                    ].map(([k, v]) => (
                      <div key={k} style={{ display: 'flex', justifyContent: 'space-between',
                        padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>{k}</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-ghost" onClick={() => setStep('select')} style={{ flex: 1 }}>← Back</button>
                  <motion.button className="btn btn-green" onClick={openRazorpay}
                    disabled={paying || loading} style={{ flex: 2 }}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    {paying || loading
                      ? <><span className="spinner" />&nbsp;Opening Razorpay…</>
                      : <><Zap size={16} />Pay ₹{selected?.price}</>}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
