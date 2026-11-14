// Port dari backend/app/services/scoring.py (mode mandiri).
import { formatId } from '../lib/number.js';
import { detect } from './misconceptions.js';
import { approxEqual, parseNumber } from './numbers.js';

export const MARK_LABELS = ['rusuk', 'ditanya', 'penting', 'tidak perlu'];

export function evaluateNumber(expected, wrong, answer) {
  const value = parseNumber(answer);
  if (value === null) return { valid: false };
  if (approxEqual(value, Number(expected))) return { valid: true, correct: true, misconception: null };
  return { valid: true, correct: false, misconception: detect(value, wrong) };
}

export function evaluateChoice(expected, wrong, answer, nOptions) {
  const text = String(answer ?? '').trim();
  if (!/^\d+$/.test(text)) return { valid: false };
  const index = Number(text);
  if (index < 0 || index >= nOptions) return { valid: false };
  if (index === Number(expected)) return { valid: true, correct: true, misconception: null };
  return { valid: true, correct: false, misconception: detect(index, wrong) };
}

export function evaluateMarks(targets, marks) {
  const given = {};
  for (const m of marks || []) if (MARK_LABELS.includes(m.label)) given[String(m.i)] = m.label;
  for (const [idx, label] of Object.entries(targets)) {
    if (label === 'rusuk' && given[idx] !== 'rusuk') return { valid: true, correct: false, misconception: 'MC-RUSUK' };
    if (label !== 'rusuk' && given[idx] === 'rusuk') return { valid: true, correct: false, misconception: 'MC-RUSUK' };
  }
  for (const [idx, label] of Object.entries(targets)) {
    if (label === 'ditanya' && given[idx] !== 'ditanya') return { valid: true, correct: false, misconception: null };
  }
  return { valid: true, correct: true, misconception: null };
}

export function evaluateStep(step, expected, wrong, answer, marks, targets) {
  if (step.kind === 'number') return evaluateNumber(expected, wrong, answer);
  if (step.kind === 'choice') return evaluateChoice(expected, wrong, answer, (step.options || []).length);
  if (step.kind === 'mark') return evaluateMarks(targets, marks);
  throw new Error(`Jenis langkah tidak dikenal: ${step.kind}`);
}

export function displayAnswer(step, expected) {
  if (step.kind === 'number') return step.unit ? `${formatId(Number(expected))} ${step.unit}` : formatId(Number(expected));
  if (step.kind === 'choice') return step.options[Number(expected)];
  return 'Sudah ditandai';
}
