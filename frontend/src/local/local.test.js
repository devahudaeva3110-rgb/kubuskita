import { beforeEach, describe, expect, it } from 'vitest';
import { REGISTRY, build, makeRng, volWrongs } from './itemGenerator.js';
import { approxEqual, parseNumber } from './numbers.js';
import { evaluateMarks, evaluateNumber } from './scoring.js';
import { updateFading } from './pathing.js';
import { localRequest } from './server.js';
import { getDb, resetDb } from './store.js';

describe('parseNumber (sama dengan backend)', () => {
  it.each([
    ['125', 125], ['15,625', 15.625], ['1.728', 1728], ['3/4', 0.75], ['1.728,5', 1728.5], [' 1 728 ', 1728],
  ])('%s', (raw, v) => expect(approxEqual(parseNumber(raw), v)).toBe(true));
  it.each(['', 'abc', '1.5', '3/0', '12.34'])('menolak %s', (raw) => expect(parseNumber(raw)).toBeNull());
});

describe('penilaian & miskonsepsi', () => {
  it.each([
    [5, '125', true, null], [5, '15', false, 'MC-S3'], [5, '25', false, 'MC-S2'], [5, '150', false, 'MC-LP'],
    [2.5, '15,625', true, null], [2.5, '156,25', false, 'MC-DEC'],
  ])('s=%s jawab %s', (s, ans, correct, code) => {
    const r = evaluateNumber(s ** 3, volWrongs(s), ans);
    expect(r.correct).toBe(correct);
    expect(r.misconception).toBe(code);
  });
  it('tandai info', () => {
    const t = { 0: 'rusuk', 1: 'tidak perlu', 2: 'ditanya' };
    expect(evaluateMarks(t, [{ i: 0, label: 'rusuk' }, { i: 2, label: 'ditanya' }]).correct).toBe(true);
    expect(evaluateMarks(t, [{ i: 1, label: 'rusuk' }]).misconception).toBe('MC-RUSUK');
  });
  it('fading', () => {
    expect(updateFading(1, 1, 0, 'good')[0]).toBe(2);
    expect(updateFading(2, 0, 1, 'bad')[0]).toBe(1);
  });
});

describe('semua templat konsisten', () => {
  for (const id of Object.keys(REGISTRY)) {
    it(id, () => {
      for (let seed = 0; seed < 25; seed++) {
        const b = build(id, makeRng(seed));
        expect(b.hints).toHaveLength(3);
        for (const step of b.steps) {
          if (step.kind === 'mark') {
            expect(Object.values(b.mark_targets)).toContain('rusuk');
            expect(Object.values(b.mark_targets)).toContain('ditanya');
            continue;
          }
          const exp = b.expected[step.key];
          for (const [v] of b.wrong[step.key] || []) {
            if (step.kind === 'number') expect(approxEqual(v, exp)).toBe(false);
            else expect(v).not.toBe(exp);
          }
        }
        const words = [...b.stem_parts, ...b.question_parts].map((p) => p.text).join(' ').split(/\s+/).filter(Boolean);
        expect(words.length).toBeLessThanOrEqual(40);
      }
    });
  }
});

describe('server lokal: alur lengkap', () => {
  let token;
  const call = (path, opts) => localRequest(path, opts, token);

  beforeEach(async () => {
    resetDb();
    token = (await localRequest('/auth/login', { method: 'POST', body: { code: '8a test' } })).token;
  });

  it('login menerima format 8A-XXXX dan menolak format salah', async () => {
    await expect(localRequest('/auth/login', { method: 'POST', body: { code: '8A-M4KP' } })).resolves.toHaveProperty('token');
    await expect(localRequest('/auth/login', { method: 'POST', body: { code: 'abc' } })).rejects.toMatchObject({ code: 'INVALID_CODE' });
    await expect(localRequest('/modules', {}, 'salah')).rejects.toMatchObject({ status: 401 });
  });

  it('diagnostik', async () => {
    const answers = [['D1', '1.728'], ['D2', '100'], ['D3', '64'], ['D4', '125'], ['D5', '1,4'], ['D6', '150']].map(([id, answer]) => ({ id, answer }));
    const res = await call('/diagnostic/submit', { method: 'POST', body: { answers } });
    expect(res.warmups).toEqual(['desimal']);
    expect((await call('/me')).diagnostic_done).toBe(true);
  });

  it('menyelesaikan semua modul M1–M6, ringkasan, tes', async () => {
    for (const mod of ['M1', 'M2', 'M3', 'M4', 'M5', 'M6']) {
      let res;
      do {
        const item = await call(`/items/next?module=${mod}`);
        expect(item).not.toHaveProperty('spec');
        const inst = getDb().instances[item.instance_id];
        for (const step of inst.spec.steps) {
          const body = { instance_id: item.instance_id, step: step.key };
          if (step.kind === 'mark') body.marks = Object.entries(inst.spec.mark_targets).filter(([, l]) => l === 'rusuk' || l === 'ditanya').map(([i, label]) => ({ i: Number(i), label }));
          else if (step.kind === 'choice') body.answer = String(inst.spec.expected[step.key]);
          else body.answer = String(inst.spec.expected[step.key]).replace('.', ',');
          res = await call('/attempts', { method: 'POST', body });
          expect(res.correct).toBe(true);
        }
        expect((await call(`/items/${item.instance_id}/solution`)).steps.length).toBeGreaterThan(0);
      } while (!res.set_done);
      await call(`/sets/${res.set_id}/effort`, { method: 'POST', body: { rating: 5 } });
      const sum = await call(`/sets/${res.set_id}/summary`);
      expect(sum.clean).toBe(sum.total);
    }
    const mods = (await call('/modules')).modules;
    expect(mods.every((m) => m.status === 'done')).toBe(true);
    const test = await call('/tests/pretest');
    await call('/tests/pretest/submit', { method: 'POST', body: { answers: test.items.map((t) => ({ id: t.id, text: 'x' })) } });
    expect((await call('/progress')).tests.pretest).toBe(true);
  });

  it('salah 3 kali → miskonsepsi lalu jawaban ditunjukkan', async () => {
    const item = await call('/items/next?module=M3');
    const s = getDb().instances[item.instance_id].spec.expected.s;
    await call('/attempts', { method: 'POST', body: { instance_id: item.instance_id, step: 's', answer: String(s).replace('.', ',') } });
    let res;
    for (let i = 0; i < 3; i++) res = await call('/attempts', { method: 'POST', body: { instance_id: item.instance_id, step: 'V', answer: String(3 * s).replace('.', ',') } });
    expect(res.misconception).toBe('MC-S3');
    expect(res.revealed).toBeTruthy();
    expect(res.next_step).toBe('satuan');
  });

  it('petunjuk berurutan', async () => {
    const item = await call('/items/next?module=M3');
    await expect(call(`/items/${item.instance_id}/hint?level=2`)).rejects.toMatchObject({ status: 400 });
    expect((await call(`/items/${item.instance_id}/hint?level=1`)).level).toBe(1);
  });
});
