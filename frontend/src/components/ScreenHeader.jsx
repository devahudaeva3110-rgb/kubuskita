import { useNavigate } from 'react-router-dom';

export default function ScreenHeader({ title, back = '/beranda', right = null, onBack }) {
  const navigate = useNavigate();
  return (
    <header className="screen-header">
      {back !== null ? (
        <button type="button" className="icon-btn" aria-label="Kembali" onClick={onBack || (() => navigate(back))}>
          ←
        </button>
      ) : (
        <span style={{ width: 8 }} />
      )}
      <h1>{title}</h1>
      {right}
    </header>
  );
}
