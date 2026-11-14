// Port dari backend/app/services/pathing.py (mode mandiri).
export const SET_PLANS = {
  M1: ['mudah', 'mudah', 'mudah'],
  M2: ['mudah', 'mudah', 'mudah'],
  M3: ['mudah', 'mudah', 'sedang', 'sedang'],
  M4: ['sedang', 'sedang', 'sedang'],
  M5: ['sedang', 'sedang', 'sedang', 'sedang'],
  M6: ['sedang', 'sedang', 'sulit', 'sulit'],
};

export const GOOD = 'good';
export const BAD = 'bad';
export const NEUTRAL = 'neutral';

export function outcomeOf(wrongCount, maxHint) {
  if (wrongCount === 0 && maxHint === 0) return GOOD;
  if (wrongCount >= 2 || maxHint >= 3) return BAD;
  return NEUTRAL;
}

export function updateFading(level, good, bad, outcome) {
  if (outcome === GOOD) [good, bad] = [good + 1, 0];
  else if (outcome === BAD) [good, bad] = [0, bad + 1];
  else [good, bad] = [0, 0];
  if (good >= 2) [level, good] = [Math.min(3, level + 1), 0];
  if (bad >= 2) [level, bad] = [Math.max(1, level - 1), 0];
  return [level, good, bad];
}

export function moduleStatuses(moduleIds, done) {
  const out = {};
  let given = false;
  for (const id of moduleIds) {
    if (done.has(id)) out[id] = 'done';
    else if (!given) {
      out[id] = 'recommended';
      given = true;
    } else out[id] = 'available';
  }
  return out;
}
