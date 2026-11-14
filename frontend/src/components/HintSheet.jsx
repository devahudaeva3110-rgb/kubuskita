/** Petunjuk bertingkat (T-13, F-10): pemantik → langkah → contoh langkah. */
export default function HintSheet({ hints, maxLevel, loading, onMore, onClose }) {
  const level = hints.length;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet sheet-hint" role="dialog" aria-label="Petunjuk" onClick={(e) => e.stopPropagation()}>
        <p className="sheet-title">Petunjuk</p>
        <ol className="hint-list">
          {hints.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ol>
        <div className="row">
          {level < maxLevel && (
            <button type="button" className="btn btn-hint" disabled={loading} onClick={onMore}>
              {loading ? 'Memuat…' : 'Masih bingung'}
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
