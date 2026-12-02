// Klien API. Frontend TIDAK mengakses Supabase langsung; semua lewat FastAPI.
//
// Dua mode:
// - "remote" : memanggil backend FastAPI di VITE_API_BASE_URL (data penelitian terkumpul di server).
// - "local"  : mode mandiri, seluruh logika berjalan di browser (src/local/), data di localStorage.
//              Aktif bila VITE_API_BASE_URL kosong, atau backend tidak bisa dihubungi saat login.
import { localRequest } from '../local/server.js';
import { ApiError } from './errors.js';

export { ApiError };

const BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
const TOKEN_KEY = 'kk_token';
const STUDENT_KEY = 'kk_student';
const MODE_KEY = 'kk_mode';
const DEFAULT_MODE = BASE ? 'remote' : 'local';

function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* penyimpanan tidak tersedia: sesi hanya di memori */
  }
}

let memoryToken = safeGet(TOKEN_KEY);
let mode = (memoryToken && safeGet(MODE_KEY)) || DEFAULT_MODE;
if (mode === 'remote' && !BASE) mode = 'local';

export function getToken() {
  return memoryToken;
}

export function isLocalMode() {
  return mode === 'local';
}

export function hasBackend() {
  return !!BASE;
}

export function saveSession(token, student) {
  memoryToken = token;
  safeSet(TOKEN_KEY, token);
  safeSet(MODE_KEY, token ? mode : null);
  safeSet(STUDENT_KEY, student ? JSON.stringify(student) : null);
}

export function loadStudent() {
  try {
    return JSON.parse(safeGet(STUDENT_KEY) || 'null');
  } catch {
    return null;
  }
}

export function clearSession() {
  saveSession(null, null);
  mode = DEFAULT_MODE;
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function remoteRequest(path, { method = 'GET', body, timeoutMs = 70000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = { 'Content-Type': 'application/json' };
  if (memoryToken) headers.Authorization = `Bearer ${memoryToken}`;
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Tidak tersambung ke server. Periksa internetmu, lalu coba lagi.');
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = data?.error || {};
    throw new ApiError(res.status, err.code || 'ERROR', err.message || 'Terjadi kesalahan. Coba lagi.');
  }
  return data;
}

export async function request(path, opts = {}) {
  try {
    if (mode === 'local') return await localRequest(path, opts, memoryToken);
    return await remoteRequest(path, opts);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && path !== '/auth/login') onUnauthorized();
    throw err;
  }
}

/** Login: coba backend dulu; bila backend tidak ada/tidak terjangkau → mode mandiri. */
async function login(code) {
  if (BASE) {
    try {
      mode = 'remote';
      return await remoteRequest('/auth/login', { method: 'POST', body: { code }, timeoutMs: 20000 });
    } catch (err) {
      // Penolakan asli dari backend KubusKita tetap ditampilkan. Selain itu (jaringan putus,
      // server 5xx, atau alamat bukan backend KubusKita, mis. 404 HTML) → mode mandiri.
      const genuine = err instanceof ApiError && ['INVALID_CODE', 'RATE_LIMITED', 'VALIDATION_ERROR'].includes(err.code);
      if (genuine) throw err;
    }
  }
  mode = 'local';
  return localRequest('/auth/login', { method: 'POST', body: { code } });
}

/** Panggil /health untuk "membangunkan" server gratis yang sedang tidur. */
export async function wakeServer() {
  if (!BASE || mode === 'local') return true;
  try {
    await remoteRequest('/health', { timeoutMs: 90000 });
    return true;
  } catch {
    return false;
  }
}

export const api = {
  login,
  me: () => request('/me'),
  diagnostic: () => request('/diagnostic'),
  submitDiagnostic: (answers) => request('/diagnostic/submit', { method: 'POST', body: { answers } }),
  modules: () => request('/modules'),
  progress: () => request('/progress'),
  nextItem: (moduleId) => request(`/items/next?module=${encodeURIComponent(moduleId)}`),
  attempt: (body) => request('/attempts', { method: 'POST', body }),
  hint: (instanceId, level) => request(`/items/${instanceId}/hint?level=${level}`),
  solution: (instanceId) => request(`/items/${instanceId}/solution`),
  effort: (setId, rating) => request(`/sets/${setId}/effort`, { method: 'POST', body: { rating } }),
  summary: (setId) => request(`/sets/${setId}/summary`),
  selfExplain: (body) => request('/self-explanations', { method: 'POST', body }),
  test: (kind) => request(`/tests/${kind}`),
  submitTest: (kind, answers, durationMs) =>
    request(`/tests/${kind}/submit`, { method: 'POST', body: { answers, duration_ms: durationMs } }),
};

/** Nilai kunci langkah yang belum dikerjakan (hanya mode mandiri) untuk pengaman Tutor AI. */
export async function tutorSecrets(instanceId) {
  if (mode !== 'local') return [];
  const { localTutorSecrets } = await import('../local/server.js');
  return localTutorSecrets(memoryToken, instanceId);
}
