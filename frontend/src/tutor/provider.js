// Pemanggil layanan AI untuk Tutor (F-19). Dipanggil langsung dari aplikasi
// (mode mandiri / APK) karena backend tidak dionlinekan.
//
// Konfigurasi saat build (file .env.android.local / .env.local, TIDAK di-commit):
//   VITE_AI_PROVIDER = gemini (bawaan) | groq
//   VITE_AI_API_KEY  = kunci API
//   VITE_AI_MODEL    = opsional; satu model atau daftar dipisah koma (cadangan berurutan)
// Yang dikirim ke layanan AI hanya teks soal dan percakapan, tanpa identitas siswa.

const PROVIDER = (import.meta.env.VITE_AI_PROVIDER || 'gemini').trim().toLowerCase();
const KEY = (import.meta.env.VITE_AI_API_KEY || '').trim();
// Kuota gratis Gemini dihitung per model, jadi bila satu model kena limit (429) atau
// sibuk (5xx), tutor otomatis mencoba model gratis berikutnya.
const DEFAULT_MODELS = {
  gemini: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest'],
  groq: ['llama-3.3-70b-versatile'],
};
const MODELS = (import.meta.env.VITE_AI_MODEL || '').trim()
  ? import.meta.env.VITE_AI_MODEL.split(',').map((m) => m.trim()).filter(Boolean)
  : DEFAULT_MODELS[PROVIDER] || [];
const MODEL = MODELS[0] || '';

export class TutorError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function tutorConfigured() {
  return !!KEY && !!DEFAULT_MODELS[PROVIDER] && MODELS.length > 0;
}

export function tutorInfo() {
  return { provider: PROVIDER, models: MODELS, configured: tutorConfigured() };
}

/** messages: [{ role: 'user'|'tutor', text }] */
export function buildGeminiBody(system, messages) {
  return {
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({ role: m.role === 'tutor' ? 'model' : 'user', parts: [{ text: m.text }] })),
    generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
  };
}

export function buildOpenAiBody(system, messages, model = MODEL) {
  return {
    model,
    temperature: 0.2,
    max_tokens: 300,
    messages: [{ role: 'system', content: system }, ...messages.map((m) => ({ role: m.role === 'tutor' ? 'assistant' : 'user', content: m.text }))],
  };
}

async function post(url, headers, body, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: controller.signal });
  } catch {
    throw new TutorError('NETWORK', 'Tutor butuh internet. Periksa sambunganmu, atau pakai petunjuk tertulis dulu.');
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => null);
  if (res.status === 429) throw new TutorError('RATE_LIMITED', 'Tutor sedang ramai dipakai. Tunggu 1 menit, lalu kirim lagi. Petunjuk tertulis tetap bisa dipakai.');
  if (res.status === 404) throw new TutorError('MODEL_GONE', 'Model AI tidak tersedia.');
  if (res.status === 400 || res.status === 401 || res.status === 403) throw new TutorError('AUTH', 'Tutor belum bisa dipakai (kunci API bermasalah). Beri tahu gurumu, dan pakai petunjuk tertulis dulu.');
  if (res.status >= 500) throw new TutorError('BUSY', 'Tutor sedang ramai. Tunggu sebentar, lalu kirim lagi.');
  if (!res.ok) throw new TutorError('SERVER', 'Tutor sedang gangguan. Coba lagi sebentar lagi.');
  return data;
}

/** Galat yang layak dicoba dengan model cadangan. */
export const RETRYABLE = new Set(['RATE_LIMITED', 'BUSY', 'MODEL_GONE', 'EMPTY']);

async function askOne(model, system, messages, timeoutMs) {
  let text = '';
  if (PROVIDER === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const data = await post(url, { 'x-goog-api-key': KEY }, buildGeminiBody(system, messages), timeoutMs);
    text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  } else {
    const data = await post('https://api.groq.com/openai/v1/chat/completions', { Authorization: `Bearer ${KEY}` }, buildOpenAiBody(system, messages, model), timeoutMs);
    text = data?.choices?.[0]?.message?.content || '';
  }
  if (!text.trim()) throw new TutorError('EMPTY', 'Tutor tidak memberi jawaban. Coba kirim lagi.');
  return text;
}

/** Kirim percakapan; coba model cadangan bila model pertama kena limit/sibuk. */
export async function askModel(system, messages, { timeoutMs = 30000 } = {}) {
  if (!tutorConfigured()) throw new TutorError('NOT_CONFIGURED', 'Tutor belum diaktifkan di aplikasi ini. Pakai petunjuk tertulis dulu.');
  let lastErr = null;
  for (const model of MODELS) {
    try {
      return await askOne(model, system, messages, timeoutMs);
    } catch (e) {
      lastErr = e;
      if (!RETRYABLE.has(e.code)) throw e;
    }
  }
  if (lastErr?.code === 'MODEL_GONE' || lastErr?.code === 'EMPTY') throw new TutorError('BUSY', 'Tutor sedang gangguan. Coba lagi sebentar lagi.');
  throw lastErr;
}
