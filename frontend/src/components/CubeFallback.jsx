/** Pengganti 3D bila WebGL tidak tersedia (docs/visualisasi-3d.md §2). */
export default function CubeFallback({ label, props = {} }) {
  const s = props.s;
  return (
    <figure className="scene scene-fallback" aria-label={label}>
      <svg viewBox="0 0 200 170" role="img" aria-label={label} width="100%" height="100%">
        <polygon points="100,20 170,55 100,90 30,55" fill="#A9C3EA" />
        <polygon points="30,55 100,90 100,155 30,120" fill="#7FA7E0" />
        <polygon points="170,55 100,90 100,155 170,120" fill="#5B88CC" />
        <g fill="none" stroke="#E8740C" strokeWidth="4" strokeLinejoin="round">
          <polyline points="30,55 100,20 170,55 170,120 100,155 30,120 30,55" />
          <path d="M30,55 L100,90 L170,55 M100,90 L100,155" />
        </g>
        {s !== undefined && (
          <text x="65" y="165" fontSize="14" fontWeight="700" fill="#B85A06">
            s = {String(s).replace('.', ',')} {props.unit || ''}
          </text>
        )}
      </svg>
      <figcaption className="muted small center">{label}</figcaption>
    </figure>
  );
}
