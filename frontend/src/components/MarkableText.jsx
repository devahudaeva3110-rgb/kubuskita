import { useState } from 'react';

export const MARK_LABELS = [
  { value: 'rusuk', text: 'Rusuk' },
  { value: 'ditanya', text: 'Ditanya' },
  { value: 'penting', text: 'Info penting' },
  { value: 'tidak perlu', text: 'Tidak perlu' },
];

/**
 * Teks soal yang bisa ditandai (Tandai Info, T-06): ketuk token → pilih label.
 * parts: [{text}] atau [{text, i}] · marks: {i: label} · editable: aktif hanya saat langkah "tandai".
 */
export default function MarkableText({ parts, marks = {}, onMark, editable = false, className = '' }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <p className={className}>
        {parts.map((p, idx) => {
          if (p.i === undefined) return <span key={idx}>{p.text}</span>;
          const label = marks[p.i];
          const cls = `mark-token ${label ? `mark-${label.replace(' ', '-')}` : ''} ${editable ? 'editable' : ''}`;
          return editable ? (
            <button key={idx} type="button" className={cls} onClick={() => setOpen(p.i)} aria-label={`Tandai "${p.text}"${label ? `, sekarang: ${label}` : ''}`}>
              {p.text}
            </button>
          ) : (
            <span key={idx} className={cls}>
              {p.text}
            </span>
          );
        })}
      </p>
      {open !== null && (
        <div className="sheet-backdrop" onClick={() => setOpen(null)}>
          <div className="sheet" role="dialog" aria-label="Pilih label" onClick={(e) => e.stopPropagation()}>
            <p className="sheet-title">
              Tandai “{parts.find((p) => p.i === open)?.text}” sebagai…
            </p>
            <div className="stack">
              {MARK_LABELS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  className={`btn mark-choice mark-${l.value.replace(' ', '-')}`}
                  onClick={() => {
                    onMark?.(open, l.value);
                    setOpen(null);
                  }}
                >
                  {l.text}
                </button>
              ))}
              {marks[open] && (
                <button type="button" className="btn btn-ghost" onClick={() => { onMark?.(open, null); setOpen(null); }}>
                  Hapus tanda
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
