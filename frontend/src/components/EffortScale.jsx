/** Skala usaha mental 1–9 (Paas, 1992) — satu ketukan (F-12). */
export default function EffortScale({ value, onChange }) {
  return (
    <div className="effort">
      <div className="effort-grid" role="radiogroup" aria-label="Seberapa berat usahamu, 1 sampai 9">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            className={`effort-btn ${value === n ? 'selected' : ''}`}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="row muted small">
        <span>Sangat ringan</span>
        <span className="spacer" />
        <span>Sangat berat</span>
      </div>
    </div>
  );
}
