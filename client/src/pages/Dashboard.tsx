import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Package, Lock, Users, TrendingUp, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { Locker, Booking, PricingOption, User } from '../types';
import Navbar from '../components/Navbar';
import LockerCard from '../components/LockerCard';
import AcquireModal from '../components/AcquireModal';
import OTPModal from '../components/OTPModal';
import PenaltyModal from '../components/PenaltyModal';

const TABS = [
  { key: 'mine',      label: 'My Lockers', icon: <Package size={15} /> },
  { key: 'available', label: 'Available',  icon: <Lock    size={15} /> },
  { key: 'occupied',  label: 'Occupied',   icon: <Users   size={15} /> },
] as const;

type TabKey = typeof TABS[number]['key'];

interface OtpTarget { locker: Locker; bookingId: string; }
interface PickupTarget { locker: Locker; booking: Booking; }
interface PenaltyTarget { locker: Locker; booking: Booking; penalty: number; }

export default function Dashboard() {
  const user: User = JSON.parse(localStorage.getItem('tuckit_user') || '{}');

  const [lockers,    setLockers]    = useState<Locker[]>([]);
  const [myBooked,   setMyBooked]   = useState<Booking[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [tab,        setTab]        = useState<TabKey>('mine');
  const [refreshing, setRefreshing] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  const [acquireTarget, setAcquireTarget] = useState<Locker | null>(null);
  const [otpTarget,     setOtpTarget]     = useState<OtpTarget | null>(null);
  const [pickupTarget,  setPickupTarget]  = useState<PickupTarget | null>(null);
  const [penaltyTarget, setPenaltyTarget] = useState<PenaltyTarget | null>(null);

  /* ── Fetch data ── */
  const fetchData = useCallback(async (quiet = false) => {
    try {
      quiet ? setRefreshing(true) : setLoading(true);
      const [lRes, mRes] = await Promise.all([api.get('/lockers'), api.get('/lockers/my')]);

      const allLockers: Locker[]  = lRes.data.lockers;
      const myBookings: Booking[] = mRes.data.bookings;
      const myIds = new Set(myBookings.map(b => b.locker_id));

      const merged: Locker[] = allLockers.map(l => {
        const myB = myBookings.find(b => b.locker_id === l.id);
        if (myB) return { ...l, ...myB, locker_status: l.status, id: l.id, booking_id: myB.id };
        return l;
      });

      setLockers(merged);
      setMyBooked(myBookings);
    } catch {
      toast.error('Failed to load lockers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const id = setInterval(() => fetchData(true), 30000);
    return () => clearInterval(id);
  }, [fetchData]);

  /* ── Filtered lists ── */
  const mySet = new Set(myBooked.map(b => b.locker_id));

  const tabLockers: Record<TabKey, Locker[]> = {
    mine:      lockers.filter(l => mySet.has(l.id)),
    available: lockers.filter(l => l.status === 'available'),
    occupied:  lockers.filter(l => l.status !== 'available'),
  };

  const stats = [
    { label: 'My Lockers', value: myBooked.length,                             color: 'var(--purple)', bg: 'var(--purple-dim)', icon: <Package   size={20} /> },
    { label: 'Available',  value: lockers.filter(l => l.status==='available').length, color: 'var(--green)',  bg: 'var(--green-dim)',  icon: <Lock      size={20} /> },
    { label: 'Total',      value: lockers.length,                              color: 'var(--cyan)',   bg: 'var(--cyan-dim)',   icon: <TrendingUp size={20} /> },
    { label: 'Overdue',    value: lockers.filter(l => l.status==='overdue').length,   color: 'var(--red)',    bg: 'var(--red-dim)',    icon: <Zap       size={20} /> },
  ];

  /* ── Handlers ── */
  const handleAction = async (locker: Locker) => {
    if (locker.status === 'available') { setAcquireTarget(locker); return; }
    if (!mySet.has(locker.id)) return;

    const booking = myBooked.find(b => b.locker_id === locker.id);
    if (!booking) return;

    // Open → pickup
    if (locker.is_open === true) { setPickupTarget({ locker, booking }); return; }

    // Overdue & penalty not paid
    if ((locker.status === 'overdue' || booking.status === 'overdue') && booking.penalty_paid === 0) {
      setPenaltyTarget({ locker, booking, penalty: locker.penalty_amount ?? booking.penalty_amount ?? 0 });
      return;
    }

    // Request OTP (works for 'active' AND 'partial' — fix for reopen bug)
    await handleRequestOTP(locker, booking.id);
  };

  const handleRequestOTP = async (locker: Locker, bookingId: string) => {
    setModalLoading(true);
    try {
      await api.post('/lockers/request-otp', { booking_id: bookingId });
      setOtpTarget({ locker, bookingId });
      toast.success('OTP sent to your email 📧');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setModalLoading(false);
    }
  };

  /* Acquire locker after Razorpay payment */
  const handleAcquire = async (paymentId: string, pricing: PricingOption) => {
    if (!acquireTarget) return;
    setModalLoading(true);
    try {
      await api.post('/lockers/acquire', {
        locker_id: acquireTarget.id,
        duration_hours: pricing.hours,
        payment_id: paymentId,
      });
      toast.success(`✅ Locker ${acquireTarget.locker_code} acquired for ${pricing.label}!`);
      setAcquireTarget(null);
      await fetchData(true);
      // Auto-request OTP for the new booking
      const freshMy: Booking[] = (await api.get('/lockers/my')).data.bookings;
      const newBooking = freshMy.find(b => b.locker_id === acquireTarget.id);
      if (newBooking) await handleRequestOTP(acquireTarget, newBooking.id);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Acquisition failed');
    } finally {
      setModalLoading(false);
    }
  };

  const handleVerifyOTP = async (code: string) => {
    if (!otpTarget) return;
    setModalLoading(true);
    try {
      await api.post('/lockers/verify-otp', { booking_id: otpTarget.bookingId, otp: code });
      toast.success('🔓 Locker is now OPEN!');
      setOtpTarget(null);
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Invalid OTP');
    } finally {
      setModalLoading(false);
    }
  };

  const handlePickup = async (isFull: boolean) => {
    if (!pickupTarget) return;
    setModalLoading(true);
    try {
      const { data } = await api.post('/lockers/pickup', { booking_id: pickupTarget.booking.id, is_full: isFull });
      toast.success(data.message);
      setPickupTarget(null);
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Pickup failed');
    } finally {
      setModalLoading(false);
    }
  };

  const handleCloseOnly = async () => {
    if (!pickupTarget) return;
    setModalLoading(true);
    try {
      await api.post('/lockers/close', { booking_id: pickupTarget.booking.id });
      toast.success('🔒 Locker closed! Your items are secure.');
      setPickupTarget(null);
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Failed to close locker');
    } finally {
      setModalLoading(false);
    }
  };

  /* Pay penalty via Razorpay */
  const handlePayPenalty = async () => {
    if (!penaltyTarget) return;
    const { locker, booking, penalty } = penaltyTarget;
    setModalLoading(true);
    try {
      // Create penalty order
      const { data: order } = await api.post('/payment/create-order', {
        amount: penalty, locker_id: locker.id, booking_id: booking.id, type: 'PENALTY',
      });

      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: 'Tuckit — Penalty Payment',
        description: `Locker ${locker.locker_code} overstay penalty`,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#ef4444' },
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          try {
            const { data: verified } = await api.post('/payment/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              booking_id: booking.id, type: 'PENALTY',
            });
            await api.post('/lockers/pay-penalty', { booking_id: booking.id, payment_id: verified.payment_id });
            toast.success('Penalty paid! Now requesting OTP…');
            setPenaltyTarget(null);
            await fetchData(true);
            await handleRequestOTP(locker, booking.id);
          } catch (err: any) {
            toast.error(err.response?.data?.message || 'Verification failed');
          }
        },
        modal: { ondismiss: () => setModalLoading(false) },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create penalty order');
    } finally {
      setModalLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!otpTarget) return;
    setOtpTarget(null);
    await handleRequestOTP(otpTarget.locker, otpTarget.bookingId);
  };

  /* ── Render ── */
  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar user={user} />

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }} style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: '1.9rem', marginBottom: 4 }}>
            Hey, {user.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage your smart lockers — secure, instant access with OTP.
          </p>
        </motion.div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 14, marginBottom: 32 }}>
          {stats.map((s, i) => (
            <motion.div key={s.label} className="stat-card"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.4 }}>
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Space Grotesk', color: s.color }}>
                  {s.value}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tab bar + Refresh */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div className="tab-bar">
            {TABS.map(t => (
              <button key={t.key} className={`tab-item ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
                {t.icon} {t.label}
                <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '1px 7px', borderRadius: 99,
                  background: tab === t.key ? 'rgba(255,255,255,0.25)' : 'var(--bg)',
                  color: tab === t.key ? '#fff' : 'var(--text-muted)' }}>
                  {tabLockers[t.key]?.length}
                </span>
              </button>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => fetchData(true)} disabled={refreshing}>
            <RefreshCw size={13} style={{ animation: refreshing ? 'spin 0.7s linear infinite' : 'none' }} />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>

        {/* Locker grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="spinner spinner-dark" style={{ width: 36, height: 36, borderWidth: 3, margin: '0 auto 16px' }} />
            <p>Loading lockers…</p>
          </div>
        ) : tabLockers[tab].length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>
              {tab === 'mine' ? '🔐' : tab === 'available' ? '🎉' : '📦'}
            </div>
            <h3 style={{ marginBottom: 8, color: 'var(--text-muted)' }}>
              {tab === 'mine' ? 'No active lockers' : tab === 'available' ? 'All lockers occupied' : 'No occupied lockers'}
            </h3>
            {tab === 'mine' && <p style={{ fontSize: '0.85rem' }}>Switch to "Available" to acquire a locker.</p>}
          </motion.div>
        ) : (
          <motion.div className="locker-grid" layout>
            <AnimatePresence>
              {tabLockers[tab].map((locker, idx) => {
                const isMine = mySet.has(locker.id);
                const showAction =
                  locker.status === 'available' ||
                  (isMine && (
                    locker.status === 'acquired' ||
                    locker.status === 'partial' ||   // ← fix reopen bug
                    locker.status === 'overdue' ||
                    locker.is_open === true
                  ));
                return (
                  <LockerCard key={locker.id} locker={locker} isMine={isMine}
                    idx={idx} onAction={showAction ? handleAction : null} />
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* Modals */}
      {acquireTarget && (
        <AcquireModal locker={acquireTarget} user={user}
          onSuccess={handleAcquire} onClose={() => setAcquireTarget(null)} loading={modalLoading} />
      )}
      {otpTarget && (
        <OTPModal onVerify={handleVerifyOTP} onClose={() => setOtpTarget(null)}
          onResend={handleResendOTP} loading={modalLoading} />
      )}
      {penaltyTarget && (
        <PenaltyModal
          booking={{ ...penaltyTarget.booking, locker_code: penaltyTarget.locker.locker_code }}
          penaltyAmount={penaltyTarget.penalty}
          onPay={handlePayPenalty} onClose={() => setPenaltyTarget(null)} loading={modalLoading} />
      )}

      {/* Pickup modal */}
      <AnimatePresence>
        {pickupTarget && (
          <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setPickupTarget(null); }}>
            <motion.div className="modal-box"
              initial={{ opacity: 0, scale: 0.88, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 40 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}>
              <div className="text-center" style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 52, marginBottom: 12 }}>📦</div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: 6 }}>Pickup — {pickupTarget.locker.locker_code}</h3>
                <p style={{ fontSize: '0.85rem' }}>Locker is open. Choose your pickup option:</p>
              </div>

              {pickupTarget.booking.status === 'overdue' && (
                <div style={{ padding: '10px 14px', background: 'var(--red-dim)',
                  border: '1px solid #fca5a5', borderRadius: 10,
                  fontSize: '0.8rem', color: 'var(--red)', marginBottom: 18, textAlign: 'center' }}>
                  ⚠ Overstay detected — only <strong>full pickup</strong> is allowed.
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <motion.button className="btn btn-green btn-block" style={{ padding: 14 }}
                  onClick={() => handlePickup(true)} disabled={modalLoading}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  {modalLoading ? <span className="spinner" /> : '✅ Full Pickup — Free the locker'}
                </motion.button>
                {pickupTarget.booking.status !== 'overdue' && (
                  <motion.button className="btn btn-amber btn-block" style={{ padding: 14 }}
                    onClick={() => handlePickup(false)} disabled={modalLoading}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    📦 Partial Pickup — Keep locker for later
                  </motion.button>
                )}
                {pickupTarget.booking.status !== 'overdue' && (
                  <motion.button className="btn btn-ghost btn-block" style={{ padding: 14,
                    border: '1px solid var(--border-hi)', color: 'var(--text-muted)' }}
                    onClick={handleCloseOnly} disabled={modalLoading}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    🔒 Just Close — Keep items, close locker
                  </motion.button>
                )}
                <button className="btn btn-ghost btn-block" onClick={() => setPickupTarget(null)} disabled={modalLoading}>
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
