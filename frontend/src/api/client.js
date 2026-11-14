// Klien API. Frontend TIDAK mengakses Supabase langsung; semua lewat FastAPI.

const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
const TOKEN_KEY = 'kk_token';
const STUDENT_KEY = 'kk_student';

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

export function getToken() {
  return memoryToken;
}

export function saveSession(token, student) {
  memoryToken = token;
  safeSet(TOKEN_KEY, token);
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
}

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export async function request(path, { method = 'GET', body, timeoutMs = 70000 } = {}) {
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
    if (res.status === 401 && path !== '/auth/login') onUnauthorized();
    throw new ApiError(res.status, err.code || 'ERROR', err.message || 'Terjadi kesalahan. Coba lagi.');
  }
  return data;
}

/** Panggil /health untuk "membangunkan" server gratis yang sedang tidur. */
export async function wakeServer() {
  try {
    await request('/health', { timeoutMs: 90000 });
    return true;
  } catch {
    return false;
  }
}

export const api = {
  login: (code) => request('/auth/login', { method: 'POST', body: { code } }),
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
