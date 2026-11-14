// Penyimpanan mode mandiri: localStorage (fallback ke memori bila tidak tersedia).
const KEY = 'kk_local_db_v1';
const MAX_ATTEMPTS = 3000;

function empty() {
  return {
    students: {},
    sets: {},
    instances: {},
    attempts: [],
    hints: [],
    diagnostic: {},
    progress: {},
    effort: {},
    selfExplanations: [],
    tests: {},
  };
}

let db = null;

export function getDb() {
  if (db) return db;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    db = raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    db = empty();
  }
  return db;
}

export function saveDb() {
  if (!db) return;
  if (db.attempts.length > MAX_ATTEMPTS) db.attempts = db.attempts.slice(-MAX_ATTEMPTS);
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* penyimpanan penuh/diblokir: data tetap di memori selama tab terbuka */
  }
}

export function resetDb() {
  db = empty();
  saveDb();
}

export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
export const nowIso = () => new Date().toISOString();
