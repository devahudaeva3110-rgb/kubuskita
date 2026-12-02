import { afterEach, describe, expect, it, vi } from 'vitest';
import { ensureQuestion, extractNumbers, fixTerms, guardReply, leaksAnswer, limitWords, wordCount } from './guard.js';
import { MAX_WORDS, SYSTEM_PROMPT, buildContext, buildMaterialContext, hintLevelFor, materialDigest, openingMessage, segmentText } from './prompt.js';
import { buildGeminiBody, buildOpenAiBody } from './provider.js';

const item = {
  stem_parts: [{ text: 'Sebuah bak mandi berbentuk kubus dengan rusuk 50 cm diisi air hingga penuh.' }],
  question_parts: [{ text: 'Berapa liter air di dalam bak?' }],
  literacy_process: 'menerapkan',
};
const step = { key: 'V', label: 'Hitung volume (cm³)', kind: 'number', unit: 'cm³' };

describe('prompt RMT', () => {
  it('memuat aturan inti: tanpa jawaban akhir, batas kata, tiga fase RMT, MLE, beban kognitif', () => {
    expect(SYSTEM_PROMPT).toMatch(/Jangan pernah menyebut jawaban akhir/);
    expect(SYSTEM_PROMPT).toContain(`${MAX_WORDS} kata`);
    for (const s of ['Fase I', 'Fase II', 'Fase III', 'Intensionalitas', 'Transendensi', 'Intrinsic load', 'Extraneous load', 'Germane load', 'Tingkat 3']) {
      expect(SYSTEM_PROMPT).toContain(s);
    }
  });

  it('konteks berisi soal, langkah aktif, miskonsepsi; tanpa identitas siswa', () => {
    const ctx = buildContext({ item, step, wrongCount: 2, hintLevel: 2, lastResult: { correct: false, feedback: 'Kamu mengalikan 3.', misconception: 'MC-S3' } });
    expect(ctx).toContain('rusuk 50 cm');
    expect(ctx).toContain('Langkah aktif: Hitung volume (cm³)');
    expect(ctx).toContain('MC-S3');
    expect(ctx).toContain('tingkat: 2');
    expect(ctx).not.toMatch(/Siswa \d|8A-/);
  });

  it('tingkat petunjuk naik sesuai kesulitan dan berhenti di 3', () => {
    expect(hintLevelFor(0, 1)).toBe(1);
    expect(hintLevelFor(2, 1)).toBe(2);
    expect(hintLevelFor(0, 3)).toBe(2);
    expect(hintLevelFor(9, 9)).toBe(3);
  });

  it('pesan pembuka bertanya dulu (resiprositas)', () => {
    expect(openingMessage(step)).toMatch(/\?$/);
  });
});

describe('pengaman balasan', () => {
  it('membaca angka berformat Indonesia', () => {
    expect(extractNumbers('125.000 cm³ = 125 liter, 1,5 m')).toEqual([125000, 125, 1.5]);
  });

  it('mengganti balasan yang membocorkan jawaban', () => {
    const r = guardReply('Volumenya 125.000 cm³. Paham?', { secrets: [125000, 125], problemText: flatItem(), step });
    expect(r.replaced).toBe(true);
    expect(r.text).not.toMatch(/125/);
  });

  it('angka yang sudah ada di soal tidak dianggap bocor', () => {
    expect(leaksAnswer('Rusuknya 50 cm. Berapa kali 50 perlu dikalikan?', [50, 125000], flatItem())).toBe(false);
  });

  it('balasan dipangkas ≤ 40 kata dan tetap menyimpan pertanyaan', () => {
    const long = `${'Ini kalimat penjelasan yang cukup panjang sekali. '.repeat(8)}Apa langkahmu berikutnya?`;
    const out = limitWords(long);
    expect(wordCount(out)).toBeLessThanOrEqual(MAX_WORDS);
    expect(out).toMatch(/Apa langkahmu berikutnya\?$/);
  });

  it('markdown dibuang', () => {
    expect(guardReply('**Coba** lihat `rusuk`-nya. Berapa panjangnya?').text).toBe('Coba lihat rusuk-nya. Berapa panjangnya?');
  });
});

describe('format permintaan', () => {
  const msgs = [
    { role: 'user', text: 'halo' },
    { role: 'tutor', text: 'Apa yang kamu ketahui?' },
  ];
  it('Gemini: role model & systemInstruction', () => {
    const b = buildGeminiBody('SYS', msgs);
    expect(b.systemInstruction.parts[0].text).toBe('SYS');
    expect(b.contents.map((c) => c.role)).toEqual(['user', 'model']);
  });
  it('OpenAI-compatible (Groq): role system/assistant', () => {
    expect(buildOpenAiBody('SYS', msgs).messages.map((m) => m.role)).toEqual(['system', 'user', 'assistant']);
  });
});

function flatItem() {
  return `${item.stem_parts[0].text} ${item.question_parts[0].text}`;
}

describe('batas materi', () => {
  it('ringkasan memuat seluruh modul M1–M6 dan fakta kunci', () => {
    const d = materialDigest();
    for (const s of ['M1 Mengenal Kubus', 'M6 Soal Cerita', '12 rusuk', '1 dm³ = 1 liter', '7³=343', 'luas permukaan', 'Pangkat tiga']) expect(d).toContain(s);
    expect(d).not.toContain('**');
  });
  it('prompt sistem mengunci topik ke volume kubus dan menolak topik lain', () => {
    expect(SYSTEM_PROMPT).toContain('BATAS MATERI');
    expect(SYSTEM_PROMPT).toMatch(/balok, tabung, bola/);
    expect(SYSTEM_PROMPT).toContain('RINGKASAN MATERI (satu-satunya sumber)');
  });
  it('konteks mode materi berisi layar yang dibuka', () => {
    const ctx = buildMaterialContext({ moduleTitle: 'M5 Konversi', screenText: 'Ingat: **1 dm³ = 1 liter**' });
    expect(ctx).toContain('Mode: materi');
    expect(ctx).toContain('1 dm³ = 1 liter');
    expect(ctx).not.toContain('**');
    expect(buildMaterialContext()).toContain('beranda');
  });
  it('teks segmen contoh lengkap ikut langkahnya', () => {
    expect(segmentText({ type: 'worked', problem: 'P.', ask: 'A?', steps: [['Rumus', 'V = s³']] })).toBe('P. A? Rumus: V = s³');
    expect(openingMessage(null, 'materi')).toMatch(/\?$/);
  });
});

describe('model cadangan saat limit', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });
  it('429 pada model pertama → mencoba model berikutnya', async () => {
    vi.stubEnv('VITE_AI_API_KEY', 'kunci-uji');
    vi.stubEnv('VITE_AI_MODEL', 'model-a, model-b');
    const calls = [];
    vi.stubGlobal('fetch', async (url) => {
      calls.push(url);
      if (url.includes('model-a')) return { status: 429, ok: false, json: async () => ({}) };
      return { status: 200, ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Berapa rusuknya?' }] } }] }) };
    });
    vi.resetModules();
    const { askModel } = await import('./provider.js');
    expect(await askModel('SYS', [{ role: 'user', text: 'hai' }])).toBe('Berapa rusuknya?');
    expect(calls.length).toBe(2);
  });
  it('semua model kena limit → pesan ramah', async () => {
    vi.stubEnv('VITE_AI_API_KEY', 'kunci-uji');
    vi.stubEnv('VITE_AI_MODEL', 'model-a,model-b');
    vi.stubGlobal('fetch', async () => ({ status: 429, ok: false, json: async () => ({}) }));
    vi.resetModules();
    const { askModel } = await import('./provider.js');
    await expect(askModel('SYS', [{ role: 'user', text: 'hai' }])).rejects.toThrow(/Tunggu 1 menit/);
  });
  it('kunci salah tidak diulang ke model lain', async () => {
    vi.stubEnv('VITE_AI_API_KEY', 'kunci-uji');
    vi.stubEnv('VITE_AI_MODEL', 'model-a,model-b');
    let n = 0;
    vi.stubGlobal('fetch', async () => (n++, { status: 403, ok: false, json: async () => ({}) }));
    vi.resetModules();
    const { askModel } = await import('./provider.js');
    await expect(askModel('SYS', [{ role: 'user', text: 'hai' }])).rejects.toThrow(/kunci API/);
    expect(n).toBe(1);
  });
});

describe('koreksi istilah & pertanyaan penutup', () => {
  it('sisi × sisi × sisi dikoreksi menjadi rusuk', () => {
    expect(fixTerms('yaitu sisi dikali sisi dikali sisi.')).toBe('yaitu rusuk × rusuk × rusuk.');
    expect(fixTerms('Sisi kali sisi kali sisi')).toBe('rusuk × rusuk × rusuk');
    expect(fixTerms('Kubus punya 6 sisi.')).toBe('Kubus punya 6 sisi.');
  });
  it('balasan tanpa pertanyaan diberi pertanyaan penuntun', () => {
    expect(ensureQuestion('Coba ingat rumusnya.')).toMatch(/\?$/);
    expect(ensureQuestion('Berapa rusuknya?')).toBe('Berapa rusuknya?');
    const g = guardReply('Aku tidak boleh memberi jawaban akhir. Coba ingat rumus volume kubus.', { step });
    expect(g.text).toMatch(/\?$/);
    expect(wordCount(g.text)).toBeLessThanOrEqual(MAX_WORDS);
  });
});
