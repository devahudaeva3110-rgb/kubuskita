import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import CubeFallback from '../components/CubeFallback.jsx';
import ProgressDots from '../components/ProgressDots.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';

const TITLES = { pretest: 'Tes Awal', posttest: 'Tes Akhir' };

/** Tes literasi (F-15): 4 soal uraian, tanpa umpan balik; dinilai peneliti dengan rubrik. */
export default function TestScreen() {
  const { kind } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [index, setIndex] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const started = useRef(Date.now());

  useEffect(() => {
    if (!TITLES[kind]) return;
    api.test(kind).then(setTest).catch((e) => setError(e.message));
  }, [kind]);

  if (!TITLES[kind]) return <Navigate to="/beranda" replace />;

  async function submit() {
    setBusy(true);
    try {
      await api.submitTest(kind, test.items.map((it) => ({ id: it.id, text: answers[it.id] || '' })), Date.now() - started.current);
      setSent(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const item = test?.items[index];
  const last = test && index === test.items.length - 1;

  if (sent || test?.done) {
    return (
      <main className="screen">
        <ScreenHeader title={TITLES[kind]} />
        <div className="screen-body">
          <p className="lesson-text">Terima kasih! Jawabanmu sudah terkirim.</p>
        </div>
        <footer className="screen-footer">
          <button className="btn btn-primary" onClick={() => navigate('/beranda')}>
            Ke beranda
          </button>
        </footer>
      </main>
    );
  }

  return (
    <main className="screen">
      <ScreenHeader title={TITLES[kind]} right={test && index >= 0 ? <ProgressDots total={test.items.length} current={index} /> : null} />
      <div className="screen-body">
        {error && <p className="error-text">{error}</p>}
        {!test && !error && <p className="muted">Memuat…</p>}
        {test && index === -1 && (
          <div className="stack">
            <p className="lesson-text">Ada <strong>4 soal cerita</strong>. Tulis langkah dan alasanmu, bukan hanya jawaban akhir.</p>
            <p className="lesson-text">Tidak ada petunjuk di tes ini. Kerjakan semampumu.</p>
          </div>
        )}
        {item && (
          <>
            <CubeFallback label={item.title} />
            <p className="lesson-text">
              <strong>{item.title}.</strong> {item.stem}
            </p>
            {item.list.length > 0 && (
              <ul>
                {item.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
            <p className="asked-box">❓ {item.question}</p>
            <textarea
              className="field"
              value={answers[item.id] || ''}
              onChange={(e) => setAnswers((a) => ({ ...a, [item.id]: e.target.value }))}
              placeholder="Tulis langkah dan jawabanmu di sini…"
              aria-label={`Jawaban ${item.title}`}
              maxLength={2000}
            />
          </>
        )}
      </div>
      {test && (
        <footer className="screen-footer">
          {index > 0 && (
            <button className="btn" onClick={() => setIndex((i) => i - 1)}>
              ← Sebelumnya
            </button>
          )}
          <button className="btn btn-primary" disabled={busy} onClick={() => (last ? submit() : setIndex((i) => i + 1))}>
            {index === -1 ? 'Mulai' : last ? (busy ? 'Mengirim…' : 'Kumpulkan') : 'Lanjut →'}
          </button>
        </footer>
      )}
    </main>
  );
}
