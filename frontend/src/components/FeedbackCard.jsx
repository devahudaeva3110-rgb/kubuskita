/** Umpan balik: menjelaskan mengapa, tidak menyalahkan (design.md §5, B6–B7). */
export default function FeedbackCard({ result, onShowWhy }) {
  if (!result) return null;
  const ok = result.correct;
  return (
    <div className={`feedback ${ok ? 'feedback-ok' : 'feedback-err'}`} role="status" aria-live="polite">
      <span className="feedback-icon" aria-hidden="true">
        {ok ? '✔' : '!'}
      </span>
      <div className="stack" style={{ gap: 6 }}>
        <p>{result.feedback}</p>
        {!ok && result.show_scene && (
          <button type="button" className="btn btn-ghost link-btn" onClick={onShowWhy}>
            Lihat kenapa
          </button>
        )}
      </div>
    </div>
  );
}
