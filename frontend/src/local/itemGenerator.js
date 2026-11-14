// Port dari backend/app/services/item_generator.py (mode mandiri).
// Jaga agar tetap sama dengan versi Python bila templat diubah.
import { formatId as f } from '../lib/number.js';
import { approxEqual } from './numbers.js';

/* ---------------------------------------------------------------- rng */
export function makeRng(seed) {
  let a = seed ?? Math.floor(Math.random() * 2 ** 32);
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    random: next,
    randint: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    choice: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

/* ---------------------------------------------------------------- util */
const step = (key, label, kind, extra = {}) => ({ key, label, kind, ...extra });
const plain = (text) => [{ text }];

class Text {
  constructor(counter) {
    this.parts = [];
    this.targets = {};
    this.counter = counter;
  }
  t(text) {
    this.parts.push({ text });
    return this;
  }
  m(text, label) {
    const i = this.counter.n++;
    this.parts.push({ text, i });
    this.targets[String(i)] = label;
    return this;
  }
}

function stemAndQuestion() {
  const counter = { n: 0 };
  return [new Text(counter), new Text(counter)];
}

function built(spec) {
  const out = {
    wrong: {},
    hints: [],
    solution: [],
    scene: null,
    scene_props: {},
    mark_targets: {},
    params: {},
    ...spec,
  };
  // Buang pola salah yang kebetulan sama dengan kunci (mis. s = 6: 6 × s × s = s³).
  for (const [key, patterns] of Object.entries(out.wrong)) {
    const exp = out.expected[key];
    if (typeof exp === 'number') out.wrong[key] = patterns.filter(([v]) => typeof v !== 'number' || !approxEqual(v, exp));
  }
  return out;
}

export function volWrongs(s) {
  const v = s ** 3;
  const wrong = [[3 * s, 'MC-S3'], [s * s, 'MC-S2'], [6 * s * s, 'MC-LP']];
  if (s !== Math.trunc(s)) wrong.push([v * 10, 'MC-DEC'], [v / 10, 'MC-DEC'], [v * 100, 'MC-DEC'], [v / 100, 'MC-DEC']);
  return wrong;
}

export function convertWrongs(base, factorUp) {
  const wrong = factorUp
    ? [[base * 10, 'MC-UNIT10'], [base * 100, 'MC-UNIT10'], [base / 1000, 'MC-UNIT10']]
    : [[base / 10, 'MC-UNIT10'], [base / 100, 'MC-UNIT10'], [base * 1000, 'MC-UNIT10']];
  return [...wrong, [base, 'MC-INC']];
}

function shuffled(rng, options, correct) {
  const order = rng.shuffle(options.map((_, i) => i));
  const newOptions = order.map((i) => options[i]);
  const oldToNew = options.map((_, i) => order.indexOf(i));
  return [newOptions, oldToNew[correct], oldToNew];
}

export const REGISTRY = {};
function template(id, module, level, context, process, build) {
  REGISTRY[id] = { id, module, level, context, process, build };
}

/* ================================================================ M1 */
template('M1-T01', 'M1', 'mudah', 'kubus', ['merumuskan'], () =>
  built({
    stem_parts: plain('Perhatikan kubus di atas. Putar untuk melihat semua sisinya.'),
    question_parts: plain('Berapa banyak rusuk sebuah kubus?'),
    steps: [step('jawab', 'Banyak rusuk', 'choice', { options: ['6', '8', '12'] })],
    expected: { jawab: 2 },
    hints: ['Rusuk adalah garis tempat dua sisi bertemu.', 'Hitung rusuk di sisi atas, sisi bawah, lalu rusuk yang tegak.', 'Atas 4, bawah 4, tegak 4. Jumlahkan.'],
    solution: ['Sisi atas punya 4 rusuk.', 'Sisi bawah punya 4 rusuk.', 'Ada 4 rusuk tegak.', '4 + 4 + 4 = 12 rusuk.'],
    scene: 'cube_explorer',
    scene_props: { highlight: 'all' },
  }),
);

template('M1-T02', 'M1', 'mudah', 'kubus', ['merumuskan'], () =>
  built({
    stem_parts: plain('Sisi kubus berbentuk persegi.'),
    question_parts: plain('Berapa banyak sisi sebuah kubus?'),
    steps: [step('jawab', 'Banyak sisi', 'choice', { options: ['4', '6', '8'] })],
    expected: { jawab: 1 },
    hints: ['Sisi adalah bidang datar yang menutup kubus.', 'Hitung: atas, bawah, depan, belakang, kiri, kanan.', 'Ada 1 atas + 1 bawah + 4 sisi tegak.'],
    solution: ['Atas dan bawah: 2 sisi.', 'Depan, belakang, kiri, kanan: 4 sisi.', '2 + 4 = 6 sisi.'],
    scene: 'cube_explorer',
    scene_props: { highlight: 'faces' },
  }),
);

template('M1-T03', 'M1', 'mudah', 'kubus', ['merumuskan'], () =>
  built({
    stem_parts: plain('Titik sudut adalah titik tempat rusuk-rusuk bertemu.'),
    question_parts: plain('Berapa banyak titik sudut sebuah kubus?'),
    steps: [step('jawab', 'Banyak titik sudut', 'choice', { options: ['6', '8', '12'] })],
    expected: { jawab: 1 },
    hints: ['Lihat titik-titik di ujung rusuk.', 'Hitung titik di sisi atas, lalu di sisi bawah.', 'Atas 4 titik, bawah 4 titik.'],
    solution: ['Sisi atas punya 4 titik sudut.', 'Sisi bawah punya 4 titik sudut.', '4 + 4 = 8 titik sudut.'],
    scene: 'cube_explorer',
    scene_props: { highlight: 'vertices' },
  }),
);

template('M1-T04', 'M1', 'mudah', 'dadu', ['merumuskan'], (rng) => {
  const s = rng.randint(2, 9);
  return built({
    stem_parts: plain(`Sebuah dadu berbentuk kubus. Panjang satu rusuknya ${s} cm.`),
    question_parts: plain('Berapa panjang rusuk yang lain?'),
    steps: [step('s', 'Panjang rusuk lain', 'number', { unit: 'cm' })],
    expected: { s },
    hints: ['Ingat sifat kubus tentang panjang rusuknya.', 'Semua rusuk kubus sama panjang.', `Rusuk yang lain juga … cm, sama dengan ${s} cm.`],
    solution: ['Semua rusuk kubus sama panjang.', `Jadi rusuk yang lain juga ${s} cm.`],
    scene: 'cube_explorer',
    scene_props: { highlight: 'one', s, unit: 'cm' },
    params: { s },
  });
});

/* ================================================================ M2 */
template('M2-T01', 'M2', 'mudah', 'kubus_satuan', ['merumuskan', 'menerapkan'], (rng) => {
  const s = rng.randint(2, 5);
  return built({
    stem_parts: plain(`Kubus besar disusun dari kubus satuan berrusuk 1 cm. Rusuk kubus besar ${s} cm.`),
    question_parts: plain('Berapa banyak kubus satuan yang menyusunnya?'),
    steps: [
      step('baris', 'Kubus dalam 1 baris', 'number', { unit: 'kubus' }),
      step('lapisan', 'Kubus dalam 1 lapisan', 'number', { unit: 'kubus' }),
      step('total', 'Kubus seluruhnya', 'number', { unit: 'kubus' }),
    ],
    expected: { baris: s, lapisan: s * s, total: s ** 3 },
    wrong: { lapisan: [[2 * s, 'MC-S2']], total: [[3 * s, 'MC-S3'], [s * s, 'MC-S2']] },
    hints: [
      'Mulai dari satu baris, lalu satu lapisan, lalu semua lapisan.',
      `Satu lapisan = ${s} baris × ${s} kubus. Ada ${s} lapisan.`,
      `${s} × ${s} = ${s * s}. Lalu ${s * s} × ${s} = …`,
    ],
    solution: [`1 baris = ${s} kubus.`, `1 lapisan = ${s} × ${s} = ${s * s} kubus.`, `${s} lapisan = ${s * s} × ${s} = ${s ** 3} kubus.`, `Volume kubus besar = ${s ** 3} cm³.`],
    scene: 'unit_cube_stack',
    scene_props: { s, stage: 3 },
    params: { s },
  });
});

template('M2-T02', 'M2', 'mudah', 'kubus_satuan', ['menafsirkan'], (rng) => {
  const s = rng.randint(3, 5);
  const base = [`${s} × 3 = ${3 * s} cm³`, `${s} × ${s} = ${s * s} cm³`, `${s} × ${s} × ${s} = ${s ** 3} cm³`];
  const [options, correct, idx] = shuffled(rng, base, 2);
  return built({
    stem_parts: plain(`Sebuah kubus memiliki rusuk ${s} cm.`),
    question_parts: plain('Manakah cara menghitung volume yang benar?'),
    steps: [step('jawab', 'Cara yang benar', 'choice', { options })],
    expected: { jawab: correct },
    wrong: { jawab: [[idx[0], 'MC-S3'], [idx[1], 'MC-S2']] },
    hints: ['Volume mengisi panjang, lebar, dan tinggi.', 'Satu lapisan = s × s. Berapa lapisannya?', `Ada ${s} lapisan, jadi kalikan lagi dengan ${s}.`],
    solution: [`Satu lapisan = ${s} × ${s} = ${s * s}.`, `Ada ${s} lapisan: ${s * s} × ${s} = ${s ** 3}.`, `Volume = ${s ** 3} cm³.`],
    scene: 'compare_s3',
    scene_props: { s },
    params: { s },
  });
});

/* ================================================================ M3 */
const CONTEXTS_M3 = [
  ['kubus', 'Sebuah kubus'],
  ['dadu', 'Sebuah dadu besar'],
  ['kotak_kado', 'Sebuah kotak kado berbentuk kubus'],
  ['rubik', 'Sebuah mainan rubik'],
];

function volumeItem(rng, s, withUnitChoice) {
  const [ctxKey, ctx] = rng.choice(CONTEXTS_M3);
  const v = s ** 3;
  const steps = [step('s', 'Diketahui: rusuk (s)', 'number', { unit: 'cm' }), step('V', 'Volume', 'number', { unit: 'cm³' })];
  const expected = { s, V: v };
  if (withUnitChoice) {
    steps.push(step('satuan', 'Satuan volume', 'choice', { options: ['cm', 'cm²', 'cm³'] }));
    expected.satuan = 2;
  }
  return built({
    stem_parts: plain(`${ctx} memiliki panjang rusuk ${f(s)} cm.`),
    question_parts: plain('Berapa volumenya?'),
    steps,
    expected,
    wrong: { V: volWrongs(s), satuan: [[0, 'MC-S3'], [1, 'MC-S2']] },
    hints: [
      'Berapa kali kamu harus mengalikan rusuknya?',
      `Hitung dulu ${f(s)} × ${f(s)}. Lalu kalikan hasilnya dengan ${f(s)}.`,
      `${f(s)} × ${f(s)} = ${f(s * s)}. Sekarang ${f(s * s)} × ${f(s)} = …`,
    ],
    solution: [`Diketahui s = ${f(s)} cm.`, 'Rumus: V = s × s × s.', `${f(s)} × ${f(s)} = ${f(s * s)}, lalu ${f(s * s)} × ${f(s)} = ${f(v)}.`, `V = ${f(v)} cm³ (cm × cm × cm = cm³).`],
    scene: 'cube_explorer',
    scene_props: { highlight: 'one', s, unit: 'cm' },
    params: { s, context: ctxKey },
  });
}

template('M3-T01', 'M3', 'mudah', 'benda_kubus', ['menerapkan'], (rng) => volumeItem(rng, rng.randint(2, 10), true));
template('M3-T02', 'M3', 'sedang', 'benda_kubus', ['menerapkan'], (rng) =>
  volumeItem(rng, rng.choice([11, 12, 13, 14, 15, 1.5, 2.5, 3.5, 1.2, 2.4]), false),
);

/* ================================================================ M4 */
template('M4-T01', 'M4', 'sedang', 'kubus', ['menerapkan'], (rng) => {
  const s = rng.randint(2, 10);
  const v = s ** 3;
  const ctx = rng.choice(['Volume sebuah kubus', 'Volume sebuah dadu besar', 'Volume sebuah kotak berbentuk kubus']);
  return built({
    stem_parts: plain(`${ctx} ${f(v)} cm³.`),
    question_parts: plain('Berapa panjang rusuknya?'),
    steps: [step('s', 'Panjang rusuk', 'number', { unit: 'cm' })],
    expected: { s },
    wrong: { s: [[v / 3, 'MC-ROOT'], [v / 2, 'MC-ROOT']] },
    hints: [
      `Cari bilangan yang jika dikali tiga kali hasilnya ${f(v)}.`,
      'Coba tabel: 1³ = 1, 2³ = 8, 3³ = 27, 4³ = 64, 5³ = 125, …',
      `Coba ${s - 1} × ${s - 1} × ${s - 1} dan ${s + 1} × ${s + 1} × ${s + 1}. Mana yang terlalu kecil atau besar?`,
    ],
    solution: [`Cari s sehingga s × s × s = ${f(v)}.`, `${s} × ${s} × ${s} = ${f(v)}.`, `Jadi rusuknya ${s} cm (∛${f(v)} = ${s}).`],
    scene: 'cube_explorer',
    scene_props: { highlight: 'one', s, unit: 'cm', hideValue: true },
    params: { s },
  });
});

/* ================================================================ M5 */
template('M5-T01', 'M5', 'sedang', 'konversi', ['menerapkan'], (rng) => {
  const x = rng.choice([1.728, 2.5, 0.8, 3.375, 1.2, 2]);
  const ans = x * 1000;
  return built({
    stem_parts: plain(`Volume air dalam sebuah tandon ${f(x)} m³.`),
    question_parts: plain('Berapa liter air itu?'),
    steps: [step('L', 'Volume dalam liter', 'number', { unit: 'liter' })],
    expected: { L: ans },
    wrong: { L: convertWrongs(x, true) },
    hints: ['m³ ke dm³: turun satu anak tangga. Ingat 1 dm³ = 1 liter.', 'Turun satu anak tangga berarti dikali 1.000.', `${f(x)} × 1.000 = …`],
    solution: ['m³ → dm³: × 1.000.', `${f(x)} m³ = ${f(ans)} dm³.`, `1 dm³ = 1 liter, jadi ${f(ans)} liter.`],
    scene: 'conversion_ladder',
    scene_props: { from: 'm³', to: 'dm³' },
    params: { x },
  });
});

template('M5-T02', 'M5', 'sedang', 'konversi', ['menerapkan'], (rng) => {
  const y = rng.choice([1500, 2750, 500, 3375, 8000, 1728]);
  const ans = y / 1000;
  return built({
    stem_parts: plain(`Sebuah wadah berisi ${f(y)} cm³ air.`),
    question_parts: plain('Berapa liter air itu?'),
    steps: [step('L', 'Volume dalam liter', 'number', { unit: 'liter' })],
    expected: { L: ans },
    wrong: { L: convertWrongs(y, false) },
    hints: ['cm³ ke dm³: naik satu anak tangga. Ingat 1 dm³ = 1 liter.', 'Naik satu anak tangga berarti dibagi 1.000.', `${f(y)} : 1.000 = …`],
    solution: ['cm³ → dm³: : 1.000.', `${f(y)} cm³ = ${f(ans)} dm³.`, `Jadi ${f(ans)} liter.`],
    scene: 'conversion_ladder',
    scene_props: { from: 'cm³', to: 'dm³' },
    params: { y },
  });
});

template('M5-T03', 'M5', 'sedang', 'konversi', ['menerapkan'], (rng) => {
  const z = rng.choice([2, 3.5, 0.75, 1.25]);
  const ans = z * 1000;
  return built({
    stem_parts: plain(`Sebuah botol berisi ${f(z)} dm³ minyak.`),
    question_parts: plain('Berapa cm³ minyak itu?'),
    steps: [step('cm3', 'Volume dalam cm³', 'number', { unit: 'cm³' })],
    expected: { cm3: ans },
    wrong: { cm3: convertWrongs(z, true) },
    hints: ['dm³ ke cm³: turun satu anak tangga.', '1 dm³ = 10 × 10 × 10 = 1.000 cm³.', `${f(z)} × 1.000 = …`],
    solution: ['dm³ → cm³: × 1.000.', `${f(z)} × 1.000 = ${f(ans)}.`, `Jadi ${f(ans)} cm³.`],
    scene: 'conversion_ladder',
    scene_props: { from: 'dm³', to: 'cm³' },
    params: { z },
  });
});

template('M5-T04', 'M5', 'sedang', 'konversi', ['menerapkan'], (rng) => {
  const w = rng.choice([1.5, 0.25, 2.4, 0.6]);
  const ans = w * 1000;
  return built({
    stem_parts: plain(`Sebuah botol minum berisi ${f(w)} liter air.`),
    question_parts: plain('Berapa mL air itu?'),
    steps: [step('mL', 'Volume dalam mL', 'number', { unit: 'mL' })],
    expected: { mL: ans },
    wrong: { mL: convertWrongs(w, true) },
    hints: ['1 liter = 1 dm³ dan 1 mL = 1 cm³.', 'Jadi 1 liter = 1.000 mL.', `${f(w)} × 1.000 = …`],
    solution: ['1 liter = 1.000 mL.', `${f(w)} × 1.000 = ${f(ans)}.`, `Jadi ${f(ans)} mL.`],
    scene: 'conversion_ladder',
    scene_props: { from: 'dm³', to: 'cm³' },
    params: { w },
  });
});

/* ================================================================ M6 */
const MARK_STEP = step('tandai', 'Tandai rusuk dan yang ditanya', 'mark');

template('M6-T01', 'M6', 'sedang', 'bak_air', ['merumuskan', 'menerapkan', 'menafsirkan'], (rng) => {
  const s = rng.choice([1, 1.2, 1.5, 0.8]);
  const v = s ** 3;
  const liters = v * 1000;
  const galon = Math.round(liters / 19);
  const [stem, q] = stemAndQuestion();
  stem.t('Pak Budi punya bak penampungan air berbentuk kubus. Panjang rusuk bagian dalamnya ').m(`${f(s)} m`, 'rusuk').t('. Bak itu akan diisi penuh.');
  q.t('Berapa ').m('liter', 'ditanya').t(' air yang dapat ditampung bak itu?');
  const sense = [`Sekitar ${Math.max(1, Math.round(galon / 10))} galon`, `Sekitar ${galon} galon`, `Sekitar ${galon * 10} galon`];
  return built({
    stem_parts: stem.parts,
    question_parts: q.parts,
    steps: [
      MARK_STEP,
      step('s', 'Diketahui: rusuk (s)', 'number', { unit: 'm' }),
      step('ditanya', 'Ditanya', 'choice', { options: ['Volume dalam m³', 'Volume dalam liter', 'Luas permukaan'] }),
      step('model', 'Model', 'choice', { options: ['V = s × 3', 'V = s × s × s', 'V = 6 × s × s'] }),
      step('V', 'Hitung volume', 'number', { unit: 'm³' }),
      step('L', 'Ubah ke liter', 'number', { unit: 'liter' }),
      step('cek', 'Cek masuk akal: 1 galon = 19 liter. Bak ini setara…', 'choice', { options: sense }),
    ],
    expected: { s, ditanya: 1, model: 1, V: v, L: liters, cek: 1 },
    wrong: {
      ditanya: [[0, 'MC-INC'], [2, 'MC-LP']],
      model: [[0, 'MC-S3'], [2, 'MC-LP']],
      V: volWrongs(s),
      L: convertWrongs(v, true),
    },
    hints: [
      'Ikuti langkah di daftar: tandai, tulis yang diketahui, lalu hitung.',
      `Volume bak = ${f(s)} × ${f(s)} × ${f(s)} dalam m³. Lalu ubah ke liter.`,
      `${f(s)} × ${f(s)} × ${f(s)} = ${f(v)} m³. 1 m³ = 1.000 liter.`,
    ],
    solution: [
      `Diketahui s = ${f(s)} m. Ditanya: volume dalam liter.`,
      'Model: V = s × s × s.',
      `V = ${f(s)} × ${f(s)} × ${f(s)} = ${f(v)} m³.`,
      `${f(v)} m³ = ${f(v)} × 1.000 dm³ = ${f(liters)} liter.`,
      `Cek: ${f(liters)} : 19 ≈ ${galon} galon. Masuk akal untuk bak berrusuk ${f(s)} m.`,
    ],
    scene: 'water_tank',
    scene_props: { s, unit: 'm', fill: 1 },
    mark_targets: { ...stem.targets, ...q.targets },
    params: { s },
  });
});

template('M6-T02', 'M6', 'sedang', 'es_batu', ['merumuskan', 'menerapkan'], (rng) => {
  const s = rng.randint(2, 5);
  const [stem, q] = stemAndQuestion();
  stem.t('Bu Rina membuat es batu berbentuk kubus. Rusuk setiap es batu ').m(`${s} cm`, 'rusuk').t('. Ia membuat ').m('20', 'tidak perlu').t(' es batu untuk arisan.');
  q.t('Berapa ').m('cm³', 'ditanya').t(' air untuk membuat satu es batu?');
  return built({
    stem_parts: stem.parts,
    question_parts: q.parts,
    steps: [MARK_STEP, step('s', 'Diketahui: rusuk (s)', 'number', { unit: 'cm' }), step('V', 'Volume satu es batu', 'number', { unit: 'cm³' })],
    expected: { s, V: s ** 3 },
    wrong: { s: [[20, 'MC-RUSUK']], V: [...volWrongs(s), [20 * s ** 3, 'MC-RUSUK']] },
    hints: ['Yang ditanya hanya untuk SATU es batu.', `Volume satu es batu = ${s} × ${s} × ${s}.`, `${s} × ${s} = ${s * s}. Lalu ${s * s} × ${s} = …`],
    solution: [`Diketahui s = ${s} cm. Banyak es batu tidak diperlukan.`, `V = ${s} × ${s} × ${s} = ${s ** 3} cm³.`],
    scene: 'cube_explorer',
    scene_props: { highlight: 'one', s, unit: 'cm' },
    mark_targets: { ...stem.targets, ...q.targets },
    params: { s },
  });
});

const ISI_BUNGKUS = [
  ['bak mandi', (s) => `Sebuah bak mandi berbentuk kubus dengan rusuk ${s} cm akan diisi air hingga penuh.`, 'isi', [50, 60, 70, 80], 'Berapa cm³ air yang diperlukan?'],
  ['akuarium', (s) => `Sebuah akuarium berbentuk kubus dengan rusuk ${s} cm akan diisi pasir hingga penuh.`, 'isi', [30, 40], 'Berapa cm³ pasir yang diperlukan?'],
  ['kotak kado', (s) => `Sebuah kotak kado berbentuk kubus dengan rusuk ${s} cm akan dibungkus kertas kado seluruhnya.`, 'bungkus', [10, 15, 20], 'Berapa cm² kertas yang diperlukan paling sedikit?'],
  ['dadu', (s) => `Sebuah dadu besar berbentuk kubus dengan rusuk ${s} cm akan dicat seluruh permukaannya.`, 'bungkus', [8, 12], 'Berapa cm² permukaan yang dicat?'],
];

template('M6-T06', 'M6', 'sedang', 'isi_atau_bungkus', ['merumuskan', 'menerapkan'], (rng) => {
  const [name, text, kind, sizes, question] = rng.choice(ISI_BUNGKUS);
  const s = rng.choice(sizes);
  const isFill = kind === 'isi';
  const v = s ** 3;
  const lp = 6 * s * s;
  const ans = isFill ? v : lp;
  return built({
    stem_parts: plain(text(s)),
    question_parts: plain(question),
    steps: [
      step('jenis', 'Ini soal tentang…', 'choice', { options: ['Volume (mengisi ruang)', 'Luas permukaan (membungkus sisi)'] }),
      step('rumus', 'Rumus', 'choice', { options: ['s × s × s', '6 × s × s'] }),
      step('hitung', 'Hitung', 'number', { unit: isFill ? 'cm³' : 'cm²' }),
    ],
    expected: { jenis: isFill ? 0 : 1, rumus: isFill ? 0 : 1, hitung: ans },
    wrong: {
      jenis: isFill ? [[1, 'MC-LP']] : [[0, 'MC-VL']],
      rumus: isFill ? [[1, 'MC-LP']] : [[0, 'MC-VL']],
      hitung: isFill ? [[lp, 'MC-LP'], [3 * s, 'MC-S3'], [s * s, 'MC-S2']] : [[v, 'MC-VL']],
    },
    hints: [
      'Cari kata kuncinya: "diisi" atau "dibungkus/dicat"?',
      'Mengisi ruang = volume. Menutup semua sisi = luas permukaan.',
      `Volume: ${s} × ${s} × ${s}. Luas permukaan: 6 × ${s} × ${s}.`,
    ],
    solution: [
      `Kata kunci: ${isFill ? 'diisi hingga penuh → mengisi ruang' : 'dibungkus/dicat seluruhnya → menutup 6 sisi'}.`,
      `Jadi ini soal ${isFill ? 'volume: V = s × s × s' : 'luas permukaan: L = 6 × s × s'}.`,
      `${isFill ? 'V' : 'L'} = ${f(ans)} ${isFill ? 'cm³' : 'cm²'}.`,
    ],
    scene: 'fill_or_wrap',
    scene_props: { mode: isFill ? 'fill' : 'wrap' },
    params: { s, context: name },
  });
});

template('M6-T03', 'M6', 'sulit', 'akuarium', ['merumuskan', 'menerapkan', 'menafsirkan'], (rng) => {
  const s = rng.choice([40, 50, 60]);
  const [fracText, frac] = rng.choice([['½', 0.5], ['¾', 0.75]]);
  const full = s ** 3;
  const water = full * frac;
  const liters = water / 1000;
  const [stem, q] = stemAndQuestion();
  stem.t('Akuarium berbentuk kubus memiliki rusuk ').m(`${s} cm`, 'rusuk').t('. Akuarium diisi air ').m(`${fracText} bagian`, 'penting').t('. Harga ikan hiasnya ').m('Rp15.000', 'tidak perlu').t('.');
  q.t('Berapa ').m('liter', 'ditanya').t(' air di dalam akuarium?');
  return built({
    stem_parts: stem.parts,
    question_parts: q.parts,
    steps: [
      MARK_STEP,
      step('s', 'Diketahui: rusuk (s)', 'number', { unit: 'cm' }),
      step('Vpenuh', 'Volume akuarium penuh', 'number', { unit: 'cm³' }),
      step('Vair', `Volume air (${fracText} bagian)`, 'number', { unit: 'cm³' }),
      step('L', 'Ubah ke liter', 'number', { unit: 'liter' }),
    ],
    expected: { s, Vpenuh: full, Vair: water, L: liters },
    wrong: { Vpenuh: volWrongs(s), Vair: [[full, 'MC-FRAC']], L: [...convertWrongs(water, false), [full / 1000, 'MC-FRAC']] },
    hints: [
      'Harga ikan tidak diperlukan. Air hanya mengisi sebagian akuarium.',
      `Hitung volume penuh, lalu kalikan dengan ${fracText}. Terakhir ubah cm³ ke liter.`,
      `${s} × ${s} × ${s} = ${f(full)} cm³. ${f(full)} × ${fracText} = …`,
    ],
    solution: [
      `Diketahui s = ${s} cm, terisi ${fracText} bagian. Harga ikan tidak diperlukan.`,
      `Volume penuh = ${s} × ${s} × ${s} = ${f(full)} cm³.`,
      `Volume air = ${f(full)} × ${fracText} = ${f(water)} cm³.`,
      `${f(water)} cm³ : 1.000 = ${f(liters)} liter.`,
    ],
    scene: 'water_tank',
    scene_props: { s, unit: 'cm', fill: frac },
    mark_targets: { ...stem.targets, ...q.targets },
    params: { s, frac },
  });
});

template('M6-T04', 'M6', 'sulit', 'kardus', ['merumuskan', 'menerapkan'], (rng) => {
  const [big, small] = rng.choice([[60, 10], [40, 10], [30, 5], [60, 20]]);
  const n = Math.floor(big / small);
  const [stem, q] = stemAndQuestion();
  stem.t('Kardus berbentuk kubus memiliki rusuk ').m(`${big} cm`, 'rusuk').t('. Kardus diisi sabun berbentuk kubus dengan rusuk ').m(`${small} cm`, 'rusuk').t('. Harga satu sabun ').m('Rp4.000', 'tidak perlu').t('.');
  q.t('Berapa ').m('banyak sabun', 'ditanya').t(' yang muat di dalam kardus?');
  return built({
    stem_parts: stem.parts,
    question_parts: q.parts,
    steps: [MARK_STEP, step('baris', 'Sabun dalam 1 baris', 'number', { unit: 'sabun' }), step('total', 'Sabun seluruhnya', 'number', { unit: 'sabun' })],
    expected: { baris: n, total: n ** 3 },
    wrong: { baris: [[big * small, 'MC-RUSUK']], total: [[3 * n, 'MC-S3'], [n * n, 'MC-S2'], [n, 'MC-INC']] },
    hints: [
      'Bayangkan sabun disusun baris demi baris, lapis demi lapis.',
      `Satu baris: ${big} : ${small}. Lalu hitung seperti kubus satuan.`,
      `Satu baris ${n} sabun. Seluruhnya ${n} × ${n} × ${n}.`,
    ],
    solution: [`Satu baris = ${big} : ${small} = ${n} sabun.`, `Satu lapisan = ${n} × ${n} = ${n * n} sabun.`, `Ada ${n} lapisan: ${n * n} × ${n} = ${n ** 3} sabun.`],
    scene: 'unit_cube_stack',
    scene_props: { s: n, stage: 3 },
    mark_targets: { ...stem.targets, ...q.targets },
    params: { big, small },
  });
});

template('M6-T05', 'M6', 'sulit', 'perbandingan', ['menafsirkan'], (rng) => {
  const s = rng.randint(2, 4);
  const v1 = s ** 3;
  const v2 = (2 * s) ** 3;
  return built({
    stem_parts: plain(`Dina punya kubus berrusuk ${s} cm. Ia membuat kubus baru dengan rusuk 2 kali lebih panjang. Dina berkata: "Volumenya juga menjadi 2 kali."`),
    question_parts: plain('Benarkah kata Dina?'),
    steps: [
      step('V1', 'Volume kubus awal', 'number', { unit: 'cm³' }),
      step('V2', `Volume kubus baru (rusuk ${2 * s} cm)`, 'number', { unit: 'cm³' }),
      step('kali', 'Volume baru menjadi…', 'choice', { options: ['2 kali', '4 kali', '8 kali'] }),
      step('benar', 'Kata Dina…', 'choice', { options: ['Benar', 'Tidak benar'] }),
    ],
    expected: { V1: v1, V2: v2, kali: 2, benar: 1 },
    wrong: { V1: volWrongs(s), V2: [[2 * v1, 'MC-SCALE'], ...volWrongs(2 * s)], kali: [[0, 'MC-SCALE'], [1, 'MC-SCALE']], benar: [[0, 'MC-SCALE']] },
    hints: ['Hitung kedua volume dulu, lalu bandingkan.', `Rusuk baru = 2 × ${s} = ${2 * s} cm.`, `${v2} : ${v1} = …`],
    solution: [
      `Volume awal = ${s} × ${s} × ${s} = ${v1} cm³.`,
      `Volume baru = ${2 * s} × ${2 * s} × ${2 * s} = ${v2} cm³.`,
      `${v2} : ${v1} = 8. Volume menjadi 8 kali, bukan 2 kali.`,
      'Jadi kata Dina tidak benar.',
    ],
    scene: 'edge_scaling',
    scene_props: { factor: 2 },
    params: { s },
  });
});

/* ---------------------------------------------------------------- API */
export function templatesFor(moduleId, level) {
  return Object.values(REGISTRY).filter((t) => t.module === moduleId && (!level || t.level === level));
}

export function pickTemplate(moduleId, level, used, rng) {
  let candidates = templatesFor(moduleId, level);
  if (candidates.length === 0) candidates = templatesFor(moduleId);
  const fresh = candidates.filter((t) => !used.has(t.id));
  return rng.choice(fresh.length ? fresh : candidates);
}

export function build(templateId, rng = makeRng()) {
  return REGISTRY[templateId].build(rng);
}
