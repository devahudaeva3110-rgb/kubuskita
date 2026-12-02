import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import ChoiceList from '../components/ChoiceList.jsx';
import ProgressDots from '../components/ProgressDots.jsx';
import RichText from '../components/RichText.jsx';
import SceneView from '../components/SceneView.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import TutorChat from '../components/TutorChat.jsx';
import { segmentText } from '../tutor/prompt.js';
import { tutorConfigured } from '../tutor/provider.js';
import { LESSONS } from '../content/lessons.js';

const norm = (s) => String(s || '').replace(/\s|\./g, '').toLowerCase();

/** Pemutar materi bersegmen (F-03): satu ide per layar, siswa mengatur tempo (Lanjut/Ulangi). */
export default function LessonScreen() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const lesson = LESSONS[moduleId];
  const [index, setIndex] = useState(0);
  const [replay, setReplay] = useState(0);
  const [revealed, setRevealed] = useState(1);
  const [picked, setPicked] = useState(null);
  const [inputs, setInputs] = useState({});
  const [checked, setChecked] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);

  if (!lesson) return <Navigate to="/beranda" replace />;
  const total = lesson.segments.length;
  const atEnd = index >= total;
  const seg = lesson.segments[index];

  function resetSegment() {
    setRevealed(1);
    setPicked(null);
    setInputs({});
    setChecked(false);
    setReplay((r) => r + 1);
  }

  function go(delta) {
    setIndex((i) => Math.max(0, Math.min(total, i + delta)));
    resetSegment();
    window.scrollTo(0, 0);
  }

  let canNext = true;
  if (seg?.type === 'worked') canNext = revealed >= seg.steps.length;
  if (seg?.type === 'choice') canNext = picked !== null;
  if (seg?.type === 'completion') canNext = checked;

  function pick(i) {
    if (picked !== null) return;
    setPicked(i);
    api.selfExplain({ segment_id: seg.id, choice: i }).catch(() => {});
  }

  return (
    <main className="screen">
      <ScreenHeader
        title={lesson.title}
        right={
          <span className="row" style={{ gap: 8 }}>
            <ProgressDots total={total + 1} current={index} />
            {tutorConfigured() && (
              <button type="button" className="btn btn-tutor small" onClick={() => setTutorOpen(true)}>
                Tanya
              </button>
            )}
          </span>
        }
      />
      {tutorOpen && <TutorChat mode="materi" moduleTitle={`${moduleId} ${lesson.title}`} screenText={atEnd ? 'Akhir materi' : segmentText(seg)} onClose={() => setTutorOpen(false)} />}
      <div className="screen-body">
        {atEnd ? (
          <div className="stack">
            <p className="lesson-text">Materi selesai. Siap mencoba latihan singkat (3–5 soal)?</p>
            <button className="btn btn-primary" onClick={() => navigate(`/latihan/${moduleId}`)}>
              Mulai latihan →
            </button>
            <button className="btn" onClick={() => go(-total)}>
              Ulangi materi dari awal
            </button>
          </div>
        ) : (
          <>
            {seg.scene && <SceneView key={`${index}-${replay}`} scene={seg.scene} props={seg.props} label={seg.text || seg.problem} />}

            {seg.type === 'text' && (
              <>
                <RichText className="lesson-text" text={seg.text} />
                {seg.formula && <p className="math center">{seg.formula}</p>}
                {seg.table && (
                  <table className="worked-table">
                    <tbody>
                      {seg.table.map(([a, b]) => (
                        <tr key={a}>
                          <td className="math">{a}</td>
                          <td className="math">{b}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}

            {seg.type === 'choice' && (
              <>
                <p className="muted small">Jelaskan ke temanmu</p>
                <RichText className="lesson-text" text={seg.text} />
                <ChoiceList
                  options={seg.options.map((o) => o.text)}
                  value={picked}
                  onChange={pick}
                  states={picked === null ? {} : Object.fromEntries(seg.options.map((o, i) => [i, o.correct ? 'right' : i === picked ? 'wrong' : '']))}
                />
                {picked !== null && (
                  <div className={`feedback ${seg.options[picked].correct ? 'feedback-ok' : 'feedback-err'}`}>
                    <p>{seg.options[picked].feedback}</p>
                  </div>
                )}
              </>
            )}

            {(seg.type === 'worked' || seg.type === 'completion') && (
              <>
                <p className="muted small">{seg.type === 'worked' ? 'Contoh soal' : 'Sekarang kamu lengkapi'}</p>
                <p className="lesson-text">{seg.problem}</p>
                <p className="asked-box">❓ {seg.ask}</p>
              </>
            )}

            {seg.type === 'worked' && (
              <>
                <table className="worked-table">
                  <tbody>
                    {seg.steps.slice(0, revealed).map(([label, value]) => (
                      <tr key={label + value}>
                        <td>{label}</td>
                        <td>
                          <strong>{value}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {revealed < seg.steps.length && (
                  <button className="btn" onClick={() => setRevealed((r) => r + 1)}>
                    Tampilkan langkah berikutnya
                  </button>
                )}
              </>
            )}

            {seg.type === 'completion' && (
              <>
                <table className="worked-table">
                  <tbody>
                    {seg.rows.map((row, i) => (
                      <tr key={i}>
                        <td>{row.label}</td>
                        <td>
                          <span className="row" style={{ flexWrap: 'wrap' }}>
                            {row.before}
                            <input
                              className="inline-input"
                              inputMode="decimal"
                              value={inputs[i] || ''}
                              onChange={(e) => setInputs((s) => ({ ...s, [i]: e.target.value }))}
                              aria-label={`${row.label} ${row.before}`}
                            />
                            {row.after}
                            {checked && (
                              <span className={norm(inputs[i]) === norm(row.answer) ? 'edge-word' : 'muted'} style={{ color: norm(inputs[i]) === norm(row.answer) ? 'var(--ok)' : undefined }}>
                                {norm(inputs[i]) === norm(row.answer) ? '✔' : `→ ${row.answer}`}
                              </span>
                            )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!checked && (
                  <button className="btn" onClick={() => setChecked(true)}>
                    Cocokkan jawabanku
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
      {!atEnd && (
        <footer className="screen-footer">
          <button className="btn" onClick={index === 0 ? resetSegment : () => go(-1)}>
            {index === 0 ? '↺ Ulangi' : '← Kembali'}
          </button>
          <button className="btn" onClick={resetSegment} aria-label="Ulangi layar ini">
            ↺
          </button>
          <button className="btn btn-primary" disabled={!canNext} onClick={() => go(1)}>
            Lanjut →
          </button>
        </footer>
      )}
    </main>
  );
}
