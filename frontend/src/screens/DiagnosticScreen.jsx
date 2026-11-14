import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import NumberPad from '../components/NumberPad.jsx';
import ProgressDots from '../components/ProgressDots.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import { WARMUPS } from '../content/lessons.js';
import { useAuth } from '../state/AuthContext.jsx';

/** M0 Cek Kesiapan (F-01) + kartu pemanasan prasyarat (F-02). */
export default function DiagnosticScreen() {
  const navigate = useNavigate();
  const { updateStudent } = useAuth();
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(-1); // -1 = layar pembuka
  const [answers, setAnswers] = useState({});
  const [warmups, setWarmups] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.diagnostic().then((d) => setItems(d.items)).catch((e) => setError(e.message));
  }, []);

  async function finish() {
    setBusy(true);
    try {
      const res = await api.submitDiagnostic(items.map((it) => ({ id: it.id, answer: answers[it.id] || '' })));
      updateStudent({ diagnostic_done: true });
      setWarmups(res.warmups);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (warmups) {
    return (
      <main className="screen">
        <ScreenHeader title="Siap belajar" back={null} />
        <div className="screen-body">
          {warmups.length === 0 ? (
            <p className="lesson-text">Hebat! Bekal hitunganmu sudah siap. Ayo mulai belajar volume kubus.</p>
          ) : (
            <>
              <p className="lesson-text">Sebelum mulai, baca dulu pengingat singkat ini.</p>
              {warmups.map((w) => (
                <div className="card stack" key={w}>
                  <strong>{WARMUPS[w].title}</strong>
                  <p>{WARMUPS[w].text}</p>
                </div>
              ))}
            </>
          )}
        </div>
        <footer className="screen-footer">
          <button className="btn btn-primary" onClick={() => navigate('/beranda', { replace: true })}>
            Mulai belajar →
          </button>
        </footer>
      </main>
    );
  }

  const item = items[index];
  const last = index === items.length - 1;
  return (
    <main className="screen">
      <ScreenHeader title="Cek Kesiapan" back={null} right={index >= 0 && items.length > 0 ? <ProgressDots total={items.length} current={index} /> : null} />
      <div className="screen-body">
        {error && <p className="error-text">{error}</p>}
        {index === -1 ? (
          <div className="stack">
            <p className="lesson-text">Ini <strong>bukan ujian</strong>. Ada 6 soal hitungan singkat.</p>
            <p className="lesson-text">Hasilnya membantu aplikasi memilih pengingat yang kamu butuhkan.</p>
          </div>
        ) : (
          item && (
            <>
              <p className="math center" style={{ fontSize: 28, padding: '24px 0' }}>
                {item.prompt}
              </p>
              <NumberPad value={answers[item.id] || ''} onChange={(v) => setAnswers((a) => ({ ...a, [item.id]: v }))} />
              <p className="muted small center">Belum tahu? Tekan Lanjut saja.</p>
            </>
          )
        )}
      </div>
      <footer className="screen-footer">
        {index > 0 && (
          <button className="btn" onClick={() => setIndex((i) => i - 1)}>
            ← Kembali
          </button>
        )}
        <button
          className="btn btn-primary"
          disabled={busy || items.length === 0}
          onClick={() => (index === -1 || !last ? setIndex((i) => i + 1) : finish())}
        >
          {index === -1 ? 'Mulai' : last ? (busy ? 'Mengirim…' : 'Selesai') : 'Lanjut →'}
        </button>
      </footer>
    </main>
  );
}
