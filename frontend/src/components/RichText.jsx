/** Teks dengan **tebal** sederhana (tanpa HTML dari luar). */
export default function RichText({ text, as: Tag = 'p', className = '' }) {
  const parts = String(text || '').split('**');
  return (
    <Tag className={className}>
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>))}
    </Tag>
  );
}
