// Pengaman balasan Tutor AI (fungsi murni):
// - tidak boleh membocorkan jawaban langkah yang belum dikerjakan (bila diketahui),
// - paling banyak MAX_WORDS kata (aturan cognitive load no. 1),
// - teks polos tanpa markdown.
import { MAX_WORDS } from './prompt.js';

/** Ambil semua angka dari teks berformat Indonesia (1.000 ; 1,5) maupun 1.5. */
export function extractNumbers(text) {
  const out = [];
  for (const raw of String(text).match(/\d+(?:[.,]\d+)*/g) || []) {
    let s = raw;
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    const n = Number(s);
    if (!Number.isNaN(n)) out.push(n);
  }
  return out;
}

const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/**
 * Apakah balasan menyebut salah satu nilai rahasia? Nilai yang sudah tertulis di soal
 * (mis. panjang rusuk yang diketahui) tidak dianggap bocor.
 */
export function leaksAnswer(reply, secrets, problemText = '') {
  if (!secrets?.length) return false;
  const given = extractNumbers(problemText);
  const hidden = secrets.filter((v) => !given.some((g) => near(g, v)));
  return extractNumbers(reply).some((n) => hidden.some((v) => near(n, v)));
}

export function wordCount(text) {
  return String(text).trim().split(/\s+/).filter(Boolean).length;
}

/** Hapus format markdown sederhana dan rapikan spasi. */
export function plain(text) {
  return String(text)
    .replace(/\*\*|__|`|#+\s/g, '')
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Potong ke batas kata di akhir kalimat; utamakan menyimpan pertanyaan terakhir. */
export function limitWords(text, max = MAX_WORDS) {
  if (wordCount(text) <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) || [text];
  const question = [...sentences].reverse().find((s) => s.endsWith('?'));
  const kept = [];
  let budget = max - (question ? wordCount(question) : 0);
  for (const s of sentences) {
    if (s === question) continue;
    if (wordCount(s) > budget) break;
    kept.push(s);
    budget -= wordCount(s);
  }
  if (question && wordCount(question) <= max) kept.push(question);
  if (kept.length) return kept.join(' ');
  return text.split(/\s+/).slice(0, max).join(' ') + '…';
}

/**
 * Koreksi istilah yang keliru secara matematis: s adalah panjang RUSUK, bukan sisi
 * (sisi = bidang persegi). Contoh: "sisi kali sisi kali sisi" → "rusuk × rusuk × rusuk".
 */
export function fixTerms(text) {
  return String(text)
    .replace(/sisi\s*(?:×|x|kali|dikali)\s*sisi\s*(?:×|x|kali|dikali)\s*sisi/gi, 'rusuk × rusuk × rusuk')
    .replace(/panjang sisi(nya)? kubus/gi, 'panjang rusuk$1 kubus');
}

/** Setiap balasan diakhiri satu pertanyaan (resiprositas MLE). */
export function ensureQuestion(text, step = null) {
  if (/\?\s*$/.test(text)) return text;
  const q = step ? 'Apa yang akan kamu tulis untuk langkah ini?' : 'Bagian mana yang ingin kamu coba sekarang?';
  return `${text.replace(/\s+$/, '')} ${q}`;
}

export function safeFallback(step) {
  const where = step ? ` untuk langkah "${step.label}"` : '';
  return `Jawabannya kamu temukan sendiri, ya. Tulis dulu apa yang diketahui${where}. Bagian mana yang masih membingungkan?`;
}

/** Terapkan semua pengaman pada balasan AI. */
export function guardReply(reply, { secrets = [], problemText = '', step = null } = {}) {
  const cleaned = fixTerms(plain(reply));
  if (!cleaned || leaksAnswer(cleaned, secrets, problemText)) return { text: limitWords(safeFallback(step)), replaced: true };
  return { text: limitWords(ensureQuestion(cleaned, step)), replaced: false };
}
