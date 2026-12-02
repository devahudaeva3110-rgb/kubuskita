import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, isLocalMode } from '../api/client.js';
import ScreenHeader from '../components/ScreenHeader.jsx';
import TutorChat from '../components/TutorChat.jsx';
import { tutorConfigured } from '../tutor/provider.js';
import { useAuth } from '../state/AuthContext.jsx';

const STATUS_TEXT = { done: 'Selesai', recommended: 'Disarankan', available: '' };

/** Beranda (F-13): satu rekomendasi aktif, peta modul, tanpa papan peringkat. */
export default function HomeScreen() {
  const navigate = useNavigate();
  const { student, logout } = useAuth();
  const [modules, setModules] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [tutorOpen, setTutorOpen] = useState(false);

  useEffect(() => {
    Promise.all([api.modules(), api.progress()])
      .then(([m, p]) => {
        setModules(m.modules);
        setProgress(p);
      })
      .catch((e) => setError(e.message));
  }, []);

  const recommended = modules?.find((m) => m.status === 'recommended');
  const allDone = modules?.every((m) => m.status === 'done');

  return (
    <main className="screen">
      <ScreenHeader
        title={`Hai, ${student?.alias || 'Siswa'}`}
        back={null}
        right={
          <button className="btn btn-ghost small" onClick={logout}>
            Keluar
          </button>
        }
      />
      <div className="screen-body">
        {error && <p className="error-text">{error}</p>}
        {!modules && !error && <p className="muted">Memuat…</p>}
        {isLocalMode() && <p className="muted small">Mode mandiri: progresmu tersimpan di perangkat ini.</p>}
        {tutorConfigured() && (
          <button className="card module-card" onClick={() => setTutorOpen(true)}>
            <span className="module-num">?</span>
            <span className="stack" style={{ gap: 2 }}>
              <strong>Tanya Tutor</strong>
              <span className="muted small">Belum paham materi volume kubus? Diskusikan di sini.</span>
            </span>
          </button>
        )}
        {tutorOpen && <TutorChat mode="materi" onClose={() => setTutorOpen(false)} />}

        {progress && !progress.tests.pretest && (
          <button className="card module-card recommended" onClick={() => navigate('/tes/pretest')}>
            <span className="module-num">✎</span>
            <span className="stack" style={{ gap: 2 }}>
              <strong>Tes Awal</strong>
              <span className="muted small">4 soal cerita. Kerjakan sekali sebelum belajar.</span>
            </span>
          </button>
        )}

        {recommended && progress?.tests.pretest && (
          <div className="card stack">
            <span className="muted small">Lanjutkan belajar</span>
            <strong style={{ fontSize: 'var(--fs-lg)' }}>
              {recommended.order}. {recommended.title}
            </strong>
            <button className="btn btn-primary" onClick={() => navigate(`/modul/${recommended.id}`)}>
              Mulai →
            </button>
          </div>
        )}

        {modules && (
          <ul className="module-list" aria-label="Daftar modul">
            {modules.map((m) => (
              <li key={m.id}>
                <button className={`module-card ${m.status}`} onClick={() => navigate(`/modul/${m.id}`)}>
                  <span className="module-num">{m.status === 'done' ? '✔' : m.order}</span>
                  <span className="stack" style={{ gap: 2, flex: 1 }}>
                    <strong>{m.title}</strong>
                    <span className="muted small">± {m.est_minutes} menit</span>
                  </span>
                  {STATUS_TEXT[m.status] && <span className="badge">{STATUS_TEXT[m.status]}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}

        {progress && (
          <button className="module-card" onClick={() => navigate('/tes/posttest')} disabled={progress.tests.posttest}>
            <span className="module-num">✎</span>
            <span className="stack" style={{ gap: 2, flex: 1 }}>
              <strong>Tes Akhir</strong>
              <span className="muted small">
                {progress.tests.posttest ? 'Sudah dikerjakan. Terima kasih!' : allDone ? 'Semua modul selesai. Kerjakan tes akhir.' : 'Kerjakan setelah semua modul selesai.'}
              </span>
            </span>
          </button>
        )}
      </div>
    </main>
  );
}
