// Port dari backend/app/services/numbers.py (mode mandiri).
const THOUSANDS = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/;
const PLAIN = /^-?\d+(,\d+)?$/;

export function parseNumber(raw) {
  if (raw === null || raw === undefined) return null;
  let s = String(raw).trim().replace(/[\s ]/g, '');
  if (!s) return null;
  if (s.includes('/')) {
    const idx = s.indexOf('/');
    const a = parseNumber(s.slice(0, idx));
    const b = parseNumber(s.slice(idx + 1));
    if (a === null || b === null || b === 0) return null;
    return a / b;
  }
  if (s.includes('.')) {
    if (!THOUSANDS.test(s)) return null;
    s = s.replace(/\./g, '');
  } else if (!PLAIN.test(s)) return null;
  return Number(s.replace(',', '.'));
}

export function approxEqual(a, b) {
  return Math.abs(a - b) <= Math.max(1e-6 * Math.max(Math.abs(a), Math.abs(b)), 1e-9);
}
