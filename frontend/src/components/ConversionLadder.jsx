const UNITS = ['km³', 'hm³', 'dam³', 'm³', 'dm³', 'cm³', 'mm³'];

/** Tangga satuan volume (M5, T-10). from/to menyorot satu anak tangga. */
export default function ConversionLadder({ from = 'm³', to = 'dm³' }) {
  const fi = UNITS.indexOf(from);
  const ti = UNITS.indexOf(to);
  const down = ti > fi;
  const stepH = 30;
  const width = 300;
  return (
    <figure className="scene scene-ladder" aria-label={`Tangga satuan volume dari ${from} ke ${to}`}>
      <svg viewBox={`0 0 ${width} ${UNITS.length * stepH + 20}`} width="100%" role="img">
        {UNITS.map((u, i) => {
          const x = 20 + i * 26;
          const y = 10 + i * stepH;
          const active = i === fi || i === ti;
          return (
            <g key={u}>
              <rect x={x} y={y} width={110} height={stepH - 6} rx="6" fill={active ? 'var(--asked-bg)' : 'var(--surface-2)'} stroke={active ? 'var(--asked)' : 'var(--border)'} />
              <text x={x + 55} y={y + 17} textAnchor="middle" fontSize="14" fontWeight={active ? 800 : 500} fill="var(--text)">
                {u}
                {u === 'dm³' ? ' = liter' : ''}
                {u === 'cm³' ? ' = mL' : ''}
              </text>
            </g>
          );
        })}
        {fi >= 0 && ti >= 0 && fi !== ti && (
          <g>
            <path
              d={`M ${140 + fi * 26} ${10 + fi * stepH + 12} C ${210 + Math.max(fi, ti) * 10} ${10 + fi * stepH + 12}, ${210 + Math.max(fi, ti) * 10} ${10 + ti * stepH + 12}, ${140 + ti * 26} ${10 + ti * stepH + 12}`}
              fill="none"
              stroke="var(--asked)"
              strokeWidth="3"
              markerEnd="url(#arrow)"
            />
            <text x={width - 8} y={10 + ((fi + ti) / 2) * stepH + 16} textAnchor="end" fontSize="15" fontWeight="800" fill="var(--asked)">
              {down ? '× 1.000' : ': 1.000'}
            </text>
          </g>
        )}
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--asked)" />
          </marker>
        </defs>
      </svg>
      <figcaption className="muted small center">Turun 1 anak tangga: × 1.000 · Naik 1 anak tangga: : 1.000</figcaption>
    </figure>
  );
}
