// Format angka Indonesia (koma desimal, titik ribuan) — pasangan backend/app/services/numbers.py.

export function formatId(x, maxDecimals = 3) {
  if (x === null || x === undefined || Number.isNaN(Number(x))) return '';
  const neg = x < 0;
  let text = Math.abs(Number(x)).toFixed(maxDecimals);
  if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '');
  const [whole, frac] = text.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const out = frac ? `${grouped},${frac}` : grouped;
  return neg && out !== '0' ? `-${out}` : out;
}

/** Input dari NumberPad: hanya digit, satu koma, satu garis miring (pecahan). */
export function appendKey(current, key, maxLength = 12) {
  if (key === 'del') return current.slice(0, -1);
  if (current.length >= maxLength) return current;
  if (key === ',') {
    if (current === '' || current.includes(',') || current.endsWith('/')) return current;
    const lastPart = current.split('/').pop();
    if (lastPart.includes(',')) return current;
  }
  if (key === '/') {
    if (current === '' || current.includes('/') || current.endsWith(',')) return current;
  }
  return current + key;
}

/** Tampilkan input siswa dengan pemisah ribuan agar mudah dibaca (tidak mengubah nilai). */
export function prettyInput(raw) {
  if (!raw) return '';
  return raw
    .split('/')
    .map((part) => {
      const [whole, frac] = part.split(',');
      const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return frac !== undefined ? `${grouped},${frac}` : grouped;
    })
    .join('/');
}
