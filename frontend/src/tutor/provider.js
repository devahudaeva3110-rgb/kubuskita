// Pemanggil layanan AI untuk Tutor (F-19). Dipanggil langsung dari aplikasi
// (mode mandiri / APK) karena backend tidak dionlinekan.
//
// Konfigurasi saat build (file .env.android.local / .env.local, TIDAK di-commit):
//   VITE_AI_PROVIDER = gemini (bawaan) | groq
//   VITE_AI_API_KEY  = kunci API
//   VITE_AI_MODEL    = opsional; bawaan gemini-3.5-flash-lite / llama-3.3-70b-versatile
// Yang dikirim ke layanan AI hanya teks soal dan percakapan, tanpa identitas siswa.

const PROVIDER = (import.meta.env.VITE_AI_PROVIDER || 'gemini').trim().toLowerCase();
const KEY = (import.meta.env.VITE_AI_API_KEY || '').trim();
const DEFAULT_MODEL = { gemini: 'gemini-3.5-flash-lite', groq: 'llama-3.3-70b-versatile' };
const MODEL = (import.meta.env.VITE_AI_MODEL || DEFAULT_MODEL[PROVIDER] || '').trim();

export class TutorError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function tutorConfigured() {
  return !!KEY && !!DEFAULT_MODEL[PROVIDER];
}

export function tutorInfo() {
  return { provider: PROVIDER, model: MODEL, configured: tutorConfigured() };
}

/** messages: [{ role: 'user'|'tutor', text }] */
export function buildGeminiBody(system, messages) {
  return {
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({ role: m.role === 'tutor' ? 'model' : 'user', parts: [{ text: m.text }] })),
    generationConfig: { temperature: 0.4, maxOutputTokens: 400 },
  };
}

export function buildOpenAiBody(system, messages) {
  return {
    model: MODEL,
    temperature: 0.4,
    max_tokens: 300,
    messages: [{ role: 'system', content: system }, ...messages.map((m) => ({ role: m.role === 'tutor' ? 'assistant' : 'user', content: m.text }))],
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Server AI kadang sibuk (503/500): coba ulang sekali sebelum menyerah. */
async function post(url, headers, body, timeoutMs) {
  try {
    return await postOnce(url, headers, body, timeoutMs);
  } catch (e) {
    if (e.code !== 'BUSY') throw e;
    await sleep(1500);
    return postOnce(url, headers, body, timeoutMs);
  }
}

async function postOnce(url, headers, body, timeoutMs) {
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
  if (res.status === 429) throw new TutorError('RATE_LIMITED', 'Tutor sedang ramai. Tunggu sebentar, lalu kirim lagi.');
  if (res.status === 400 || res.status === 401 || res.status === 403) throw new TutorError('AUTH', 'Tutor belum bisa dipakai (kunci API bermasalah). Beri tahu gurumu, dan pakai petunjuk tertulis dulu.');
  if (res.status >= 500) throw new TutorError('BUSY', 'Tutor sedang ramai. Tunggu sebentar, lalu kirim lagi.');
  if (!res.ok) throw new TutorError('SERVER', 'Tutor sedang gangguan. Coba lagi sebentar lagi.');
  return data;
}

/** Kirim percakapan, kembalikan teks balasan mentah dari model. */
export async function askModel(system, messages, { timeoutMs = 30000 } = {}) {
  if (!tutorConfigured()) throw new TutorError('NOT_CONFIGURED', 'Tutor belum diaktifkan di aplikasi ini. Pakai petunjuk tertulis dulu.');
  let text = '';
  if (PROVIDER === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
    const data = await post(url, { 'x-goog-api-key': KEY }, buildGeminiBody(system, messages), timeoutMs);
    text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  } else {
    const data = await post('https://api.groq.com/openai/v1/chat/completions', { Authorization: `Bearer ${KEY}` }, buildOpenAiBody(system, messages), timeoutMs);
    text = data?.choices?.[0]?.message?.content || '';
  }
  if (!text.trim()) throw new TutorError('EMPTY', 'Tutor tidak memberi jawaban. Coba kirim lagi.');
  return text;
}
