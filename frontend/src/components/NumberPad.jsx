import { appendKey, prettyInput } from '../lib/number.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'];

/** Papan angka sendiri: keyboard HP tidak menutupi soal, desimal selalu koma (design.md §5). */
export default function NumberPad({ value, onChange, unit, allowFraction = false, disabled = false }) {
  const press = (k) => !disabled && onChange(appendKey(value, k));
  return (
    <div className="numpad">
      <div className="numpad-display" aria-live="polite">
        <span className="math">{prettyInput(value) || <span className="muted">…</span>}</span>
        {unit && <span className="numpad-unit">{unit}</span>}
      </div>
      <div className="numpad-grid">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            className="numpad-key"
            disabled={disabled}
            aria-label={k === 'del' ? 'Hapus' : k === ',' ? 'Koma' : k}
            onClick={() => press(k)}
          >
            {k === 'del' ? '⌫' : k}
          </button>
        ))}
        {allowFraction && (
          <button type="button" className="numpad-key numpad-wide" disabled={disabled} onClick={() => press('/')} aria-label="Garis pecahan">
            /
          </button>
        )}
      </div>
    </div>
  );
}
