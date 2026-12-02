import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import ChoiceList from '../components/ChoiceList.jsx';
import EffortScale from '../components/EffortScale.jsx';
import FeedbackCard from '../components/FeedbackCard.jsx';
import HintSheet from '../components/HintSheet.jsx';
import MarkableText from '../components/MarkableText.jsx';
import NumberPad from '../components/NumberPad.jsx';
import ProgressDots from '../components/ProgressDots.jsx';
import SceneView from '../components/SceneView.jsx';
import ScreenHeader from '../components/ScreenHeader.jsx';
import StepChecklist from '../components/StepChecklist.jsx';
import TutorChat from '../components/TutorChat.jsx';
import { tutorConfigured } from '../tutor/provider.js';
import { LESSONS } from '../content/lessons.js';

/**
 * Latihan (F-05..F-12): satu soal per layar, pemecah soal bertahap, Tandai Info,
 * umpan balik per langkah, petunjuk bertingkat, pembahasan, skala usaha mental.
 */
export default function PracticeScreen() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const [phase, setPhase] = useState('loading'); // loading | item | solution | effort | summary | error
  const [item, setItem] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [doneSteps, setDoneSteps] = useState([]);
  const [input, setInput] = useState('');
  const [choice, setChoice] = useState(null);
  const [marks, setMarks] = useState({});
  const [result, setResult] = useState(null);
  const [inputError, setInputError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hints, setHints] = useState([]);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [wrongSeen, setWrongSeen] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [why, setWhy] = useState(null);
  const [solution, setSolution] = useState(null);
  const [setInfo, setSetInfo] = useState({ id: null, done: false });
  const [rating, setRating] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const stepStart = useRef(Date.now());

  const title = LESSONS[moduleId]?.title || 'Latihan';

  const resetStepInput = () => {
    setInput('');
    setChoice(null);
    setInputError('');
    stepStart.current = Date.now();
  };

  const load = useCallback(async () => {
    setPhase('loading');
    setResult(null);
    setSolution(null);
    try {
      const data = await api.nextItem(moduleId);
      if (data.set_done) {
        setSetInfo({ id: data.set_id, done: true });
        setPhase('effort');
        return;
      }
      setItem(data);
      setStepIndex(Math.max(0, data.steps.findIndex((s) => s.key === data.current_step)));
      setDoneSteps(data.done_steps);
      setMarks({});
      setHints([]);
      setWrongSeen(false);
      setWrongCount(0);
      setTutorOpen(false);
      setSetInfo({ id: data.set_id, done: false });
      resetStepInput();
      setPhase('item');
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message);
      setPhase('error');
    }
  }, [moduleId]);

  useEffect(() => {
    load();
  }, [load]);

  const step = item?.steps[stepIndex];

  async function submit() {
    if (!step || busy) return;
    const body = { instance_id: item.instance_id, step: step.key, time_ms: Date.now() - stepStart.current, client_ts: new Date().toISOString() };
    if (step.kind === 'number') {
      if (!input) return setInputError('Tulis jawabanmu dulu dengan papan angka.');
      body.answer = input;
    } else if (step.kind === 'choice') {
      if (choice === null) return setInputError('Pilih salah satu jawaban.');
      body.answer = String(choice);
    } else {
      body.marks = Object.entries(marks)
        .filter(([, label]) => label)
        .map(([i, label]) => ({ i: Number(i), label }));
      if (body.marks.length === 0) return setInputError('Ketuk dulu kata atau angka di soal untuk menandainya.');
    }
    setBusy(true);
    setInputError('');
    try {
      const res = await api.attempt(body);
      setResult(res);
      if (!res.correct) {
        setWrongSeen(true);
        setWrongCount((n) => n + 1);
      }
      if (res.display !== null && res.display !== undefined) {
        setDoneSteps((d) => [...d, { key: step.key, display: res.display }]);
        if (res.instance_done) {
          setSetInfo({ id: res.set_id, done: res.set_done });
          const sol = await api.solution(item.instance_id);
          setSolution(sol);
          setPhase('solution');
          window.scrollTo(0, 0);
        } else {
          setStepIndex((i) => i + 1);
          resetStepInput();
        }
      } else {
        resetStepInput();
      }
    } catch (e) {
      setInputError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function openHint() {
    setHintOpen(true);
    if (hints.length > 0) return;
    setHintLoading(true);
    try {
      const upTo = Math.max(1, item.hints_used);
      const texts = [];
      for (let lv = 1; lv <= upTo; lv++) texts.push((await api.hint(item.instance_id, lv)).text);
      setHints(texts);
    } catch (e) {
      setHints([e.message]);
    } finally {
      setHintLoading(false);
    }
  }

  async function moreHint() {
    setHintLoading(true);
    try {
      const res = await api.hint(item.instance_id, hints.length + 1);
      setHints((h) => [...h, res.text]);
    } finally {
      setHintLoading(false);
    }
  }

  async function sendEffort() {
    if (!rating) return;
    setBusy(true);
    try {
      await api.effort(setInfo.id, rating);
      setSummary(await api.summary(setInfo.id));
      setPhase('summary');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const header = (
    <ScreenHeader
      title={title}
      right={item && phase !== 'effort' && phase !== 'summary' ? <span className="muted small">Soal {item.position}/{item.set_size}</span> : null}
    />
  );

  if (phase === 'loading') {
    return (
      <main className="screen">
        {header}
        <div className="screen-body">
          <p className="muted">Menyiapkan soal…</p>
        </div>
      </main>
    );
  }

  if (phase === 'error') {
    return (
      <main className="screen">
        {header}
        <div className="screen-body">
          <p className="error-text">{error}</p>
          <button className="btn btn-primary" onClick={load}>
            Coba lagi
          </button>
        </div>
      </main>
    );
  }

  if (phase === 'effort') {
    return (
      <main className="screen">
        {header}
        <div className="screen-body">
          <p className="lesson-text">
            <strong>Seberapa berat usahamu untuk mengerjakan soal tadi?</strong>
          </p>
          <EffortScale value={rating} onChange={setRating} />
          {error && <p className="error-text">{error}</p>}
        </div>
        <footer className="screen-footer">
          <button className="btn btn-primary" disabled={!rating || busy} onClick={sendEffort}>
            Kirim
          </button>
        </footer>
      </main>
    );
  }

  if (phase === 'summary' && summary) {
    return (
      <main className="screen">
        {header}
        <div className="screen-body">
          <p className="lesson-text">
            <strong>Latihan selesai!</strong>
          </p>
          <div className="card stack">
            <p>
              ✔ Kamu menyelesaikan <strong>{summary.clean}</strong> dari {summary.total} soal tanpa bantuan.
            </p>
            {summary.with_help > 0 && <p>• {summary.with_help} soal kamu selesaikan dengan petunjuk atau perbaikan. Itu bagian dari belajar.</p>}
            <p>• {summary.review_tip || 'Pertahankan! Kamu bisa lanjut ke modul berikutnya.'}</p>
          </div>
        </div>
        <footer className="screen-footer">
          <button className="btn" onClick={load}>
            Latihan lagi
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/beranda')}>
            Ke beranda
          </button>
        </footer>
      </main>
    );
  }

  const markEditable = phase === 'item' && step?.kind === 'mark';
  const hintsAllowed = item.hint_mode === 'open' || wrongSeen;
  const tutorOn = tutorConfigured();
  const showHintButton = phase === 'item' && (tutorOn || hintsAllowed);

  return (
    <main className="screen">
      {header}
      <div className="screen-body">
        <ProgressDots total={item.set_size} current={item.position - 1} />
        {item.scene && <SceneView scene={item.scene} props={item.scene_props} compact label="Gambar soal" />}

        <MarkableText parts={item.stem_parts} marks={marks} editable={markEditable} onMark={(i, l) => setMarks((m) => ({ ...m, [i]: l || undefined }))} className="lesson-text" />
        <div className="asked-box">
          <MarkableText parts={[{ text: '❓ ' }, ...item.question_parts]} marks={marks} editable={markEditable} onMark={(i, l) => setMarks((m) => ({ ...m, [i]: l || undefined }))} />
        </div>

        {phase === 'solution' && solution ? (
          <div className="card stack">
            <strong>Pembahasan</strong>
            <ol className="hint-list">
              {solution.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            {solution.wrong_steps.length > 0 && (
              <p className="muted small">Langkah yang tadi perlu diperbaiki: {item.steps.filter((s) => solution.wrong_steps.includes(s.key)).map((s) => s.label).join(', ')}.</p>
            )}
          </div>
        ) : (
          <>
            {item.guide && <p className="guide">💡 {item.guide}</p>}
            {item.steps.length > 1 && <StepChecklist steps={item.steps} currentIndex={stepIndex} doneSteps={doneSteps} />}
            <FeedbackCard result={result} onShowWhy={() => setWhy(result.show_scene)} />

            {step && (
              <div className="stack">
                <p style={{ fontWeight: 800 }}>{step.label}</p>
                {step.kind === 'number' && <NumberPad value={input} onChange={setInput} unit={step.unit} allowFraction />}
                {step.kind === 'choice' && <ChoiceList options={step.options} value={choice} onChange={setChoice} />}
                {step.kind === 'mark' && (
                  <p className="muted">
                    Ketuk angka <span className="edge-word">rusuk</span> dan kata yang <strong>ditanyakan</strong>, lalu pilih labelnya.
                  </p>
                )}
                {inputError && (
                  <p className="error-text" role="alert">
                    {inputError}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <footer className="screen-footer">
        {phase === 'solution' ? (
          <button className="btn btn-primary" onClick={() => (setInfo.done ? setPhase('effort') : load())}>
            {setInfo.done ? 'Selesai →' : 'Soal berikutnya →'}
          </button>
        ) : (
          <>
            {showHintButton && (
              <button className="btn btn-hint" onClick={() => (tutorOn ? setTutorOpen(true) : openHint())}>
                {tutorOn ? 'Tanya Tutor' : 'Butuh bantuan?'}
              </button>
            )}
            <button className="btn btn-primary" disabled={busy} onClick={submit}>
              {busy ? 'Memeriksa…' : step?.kind === 'mark' ? 'Selesai menandai' : 'Periksa'}
            </button>
          </>
        )}
      </footer>

      {tutorOpen && phase === 'item' && (
        <TutorChat
          item={item}
          step={step}
          doneSteps={doneSteps}
          lastResult={result}
          wrongCount={wrongCount}
          onOpenHints={
            hintsAllowed
              ? () => {
                  setTutorOpen(false);
                  openHint();
                }
              : null
          }
          onClose={() => setTutorOpen(false)}
        />
      )}

      {hintOpen && <HintSheet hints={hints} maxLevel={item.max_hint_level} loading={hintLoading} onMore={moreHint} onClose={() => setHintOpen(false)} />}

      {why && (
        <div className="sheet-backdrop" onClick={() => setWhy(null)}>
          <div className="sheet" role="dialog" aria-label="Penjelasan" onClick={(e) => e.stopPropagation()}>
            <p className="sheet-title">Lihat kenapa</p>
            <SceneView scene={why.scene} props={Object.keys(why.props || {}).length ? why.props : { s: 3, stage: 3, mode: 'both', factor: 2, from: 'm³', to: 'dm³', fill: 0.5 }} compact />
            <button className="btn" onClick={() => setWhy(null)}>
              Tutup
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
