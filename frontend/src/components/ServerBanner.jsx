import { useEffect, useState } from 'react';
import { wakeServer } from '../api/client.js';

/** Server gratis bisa "tidur". Tampilkan info ramah selama dibangunkan (deployment.md §5). */
export default function ServerBanner() {
  const [state, setState] = useState('checking');

  useEffect(() => {
    let alive = true;
    const slow = setTimeout(() => alive && setState((s) => (s === 'checking' ? 'slow' : s)), 2500);
    wakeServer().then((ok) => alive && setState(ok ? 'ok' : 'down'));
    return () => {
      alive = false;
      clearTimeout(slow);
    };
  }, []);

  if (state === 'ok' || state === 'checking') return null;
  return (
    <div className="server-banner" role="status">
      {state === 'slow' ? 'Menyiapkan aplikasi… (bisa sampai 1 menit)' : 'Server belum tersambung. Periksa internetmu.'}
    </div>
  );
}
