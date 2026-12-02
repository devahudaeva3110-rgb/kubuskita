import { useEffect, useRef, useState } from 'react';
import { api, tutorSecrets } from '../api/client.js';
import { guardReply } from '../tutor/guard.js';
import { SYSTEM_PROMPT, QUICK_REPLIES, buildContext, buildMaterialContext, hintLevelFor, openingMessage } from '../tutor/prompt.js';
import { askModel } from '../tutor/provider.js';

const flat = (parts) => (parts || []).map((p) => p.text).join('');

/**
 * Tutor AI interaktif (F-19; T-13, T-17, T-03, T-12, T-14).
 * mode "latihan": membimbing soal di layar tanpa memberi jawaban akhir.
 * mode "materi" : tanya jawab tentang materi volume kubus (beranda / layar materi).
 * Beban kognitif: hanya balasan tutor terakhir yang tampil (≤ 40 kata); riwayat bisa dibuka.
 */
export default function TutorChat({
  mode = 'latihan',
  item = null,
  step = null,
  doneSteps = [],
  lastResult = null,
  wrongCount = 0,
  moduleTitle = '',
  screenText = '',
  onOpenHints = null,
  onClose,
}) {
  const [messages, setMessages] = useState(() => [{ role: 'tutor', text: openingMessage(step, mode), local: true }]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const appHints = useRef([]);

  // Langkah latihan berganti → tutor menyapa langkah baru (tanpa memanggil AI).
  const stepKey = step?.key;
  const firstStep = useRef(stepKey);
  useEffect(() => {
    if (mode !== 'latihan' || stepKey === firstStep.current) return;
    firstStep.current = stepKey;
    setMessages((m) => [...m, { role: 'tutor', text: openingMessage(step, mode), local: true }]);
  }, [stepKey, step, mode]);

  async function loadAppHints(level) {
    if (!item) return;
    const max = Math.min(level, item.max_hint_level || 0);
    try {
      while (appHints.current.length < max) {
        const res = await api.hint(item.instance_id, appHints.current.length + 1);
        appHints.current = [...appHints.current, res.text];
      }
    } catch {
      /* petunjuk resmi opsional untuk konteks */
    }
  }

  async function send(textRaw) {
    const text = textRaw.trim();
    if (!text || busy) return;
    setError('');
    const history = [...messages, { role: 'student', text }];
    setMessages(history);
    setDraft('');
    setBusy(true);
    try {
      const studentTurns = history.filter((m) => m.role === 'student').length;
      const hintLevel = hintLevelFor(wrongCount, studentTurns);
      let context;
      let secrets = [];
      let problemText = '';
      if (mode === 'latihan' && item) {
        await loadAppHints(hintLevel);
        context = buildContext({ item, step, doneSteps, lastResult, wrongCount, hintLevel, appHints: appHints.current });
        problemText = `${flat(item.stem_parts)} ${flat(item.question_parts)}`;
      } else {
        context = buildMaterialContext({ moduleTitle, screenText, hintLevel });
      }
      // Pesan pembuka lokal tidak dikirim; konteks terbaru ditempel ke pesan siswa terakhir.
      const convo = history.filter((m) => !m.local).map((m) => ({ role: m.role === 'tutor' ? 'tutor' : 'user', text: m.text }));
      convo[convo.length - 1] = { role: 'user', text: `${context}\n\nSiswa: ${text}` };
      const raw = await askModel(SYSTEM_PROMPT, convo.slice(-12));
      if (mode === 'latihan' && item) secrets = await tutorSecrets(item.instance_id);
      const { text: reply } = guardReply(raw, { secrets, problemText, step });
      setMessages((m) => [...m, { role: 'tutor', text: reply }]);
    } catch (e) {
      setError(e.message);
      setMessages((m) => m.slice(0, -1));
      setDraft(text);
    } finally {
      setBusy(false);
    }
  }

  const lastTutorIndex = messages.map((m) => m.role).lastIndexOf('tutor');
  const lastTutor = messages[lastTutorIndex];
  const lastStudent = [...messages].reverse().find((m) => m.role === 'student');
  const earlier = messages.slice(0, lastTutorIndex);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet sheet-tutor" role="dialog" aria-label="Tutor" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <p className="sheet-title">Tanya Tutor</p>
          <span className="spacer" />
          {earlier.length > 0 && (
            <button type="button" className="btn btn-ghost link-btn small" onClick={() => setShowHistory((v) => !v)}>
              {showHistory ? 'Sembunyikan riwayat' : `Riwayat (${earlier.length})`}
            </button>
          )}
        </div>

        <div className="tutor-log" aria-live="polite">
          {showHistory &&
            earlier.map((m, i) => (
              <p key={i} className={`tutor-msg tutor-${m.role} tutor-old`}>
                {m.text}
              </p>
            ))}
          {!showHistory && lastStudent && messages.indexOf(lastStudent) < lastTutorIndex && <p className="tutor-msg tutor-student">{lastStudent.text}</p>}
          {lastTutor && <p className="tutor-msg tutor-tutor">{lastTutor.text}</p>}
          {busy && (
            <>
              <p className="tutor-msg tutor-student">{lastStudent?.text}</p>
              <p className="muted small">Tutor sedang berpikir…</p>
            </>
          )}
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="tutor-quick">
          {QUICK_REPLIES[mode].map((q) => (
            <button key={q} type="button" className="chip" disabled={busy} onClick={() => send(q)}>
              {q}
            </button>
          ))}
        </div>

        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <input className="field" value={draft} maxLength={300} placeholder="Tulis pertanyaanmu (tanpa data pribadi)" onChange={(e) => setDraft(e.target.value)} aria-label="Pesan untuk tutor" />
          <button type="submit" className="btn btn-primary" disabled={busy || !draft.trim()}>
            Kirim
          </button>
        </form>

        <div className="row">
          {onOpenHints && (
            <button type="button" className="btn btn-hint" onClick={onOpenHints}>
              Petunjuk tertulis
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
