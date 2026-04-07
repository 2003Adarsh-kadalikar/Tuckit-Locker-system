import { useState, useEffect } from 'react';

interface Props { expiryTime: string; }

export default function CountdownTimer({ expiryTime }: Props) {
  const [timeLeft, setTimeLeft] = useState('');
  const [variant, setVariant] = useState<'ok' | 'warning' | 'danger'>('ok');

  useEffect(() => {
    const tick = () => {
      const diff = new Date(expiryTime).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Expired');
        setVariant('danger');
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m ${s}s` : `${s}s`);
      setVariant(diff < 600000 ? 'danger' : diff < 1800000 ? 'warning' : 'ok');
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiryTime]);

  return <span className={`countdown ${variant}`}>{timeLeft}</span>;
}
