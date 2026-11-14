import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';

function formatCode(raw) {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return s.length > 2 ? `${s.slice(0, 2)}-${s.slice(2)}` : s;
}

export default function LoginScreen() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (code.replace('-', '').length < 6) {
      setError('Kode terdiri dari 6 huruf/angka, contoh 8A-M4KP.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const student = await login(code);
      navigate(student.diagnostic_done ? '/beranda' : '/cek-kesiapan', { replace: true });
    } catch (err) {
      setError(err.status === 0 ? 'Server sedang disiapkan. Tunggu sebentar, lalu coba lagi.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="screen">
      <form className="screen-body" onSubmit={submit}>
        <img src="/icon.svg" alt="" className="login-logo" />
        <h1 className="center" style={{ fontSize: 'var(--fs-h1)' }}>KubusKita</h1>
        <p className="center muted">Belajar volume kubus, langkah demi langkah.</p>
        <label className="stack" style={{ gap: 6 }}>
          <span style={{ fontWeight: 700 }}>Kode siswa</span>
          <input
            className="field"
            value={code}
            onChange={(e) => setCode(formatCode(e.target.value))}
            placeholder="8A-M4KP"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            inputMode="text"
            aria-describedby="code-help"
          />
          <span id="code-help" className="muted small">
            Lihat kartu kode dari gurumu.
          </span>
        </label>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Masuk…' : 'Masuk'}
        </button>
        <p className="muted small">
          Jawabanmu dipakai untuk penelitian tanpa nama. Kamu boleh berhenti kapan saja.
        </p>
      </form>
    </main>
  );
}
