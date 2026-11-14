export default function ProgressDots({ total, current }) {
  return (
    <div className="dots" role="img" aria-label={`Langkah ${current + 1} dari ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i <= current ? 'on' : ''} />
      ))}
    </div>
  );
}
