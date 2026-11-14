// Materi bersegmen M1–M6 (docs/contoh-materi.md). Satu ide per layar, teks ≤ 40 kata (P-01).
// Jenis segmen: text · choice (jelaskan ke temanmu) · worked (contoh lengkap) · completion (contoh berlubang).
// Contoh berlubang dicek sendiri oleh siswa (bukan penilaian); penilaian latihan tetap di backend.

export const LESSONS = {
  M1: {
    title: 'Mengenal Kubus',
    segments: [
      { type: 'text', scene: 'cube_explorer', props: { highlight: 'faces' }, text: 'Ini **kubus**. Kubus punya 6 sisi. Semua sisinya persegi yang sama besar.' },
      { type: 'text', scene: 'cube_explorer', props: { highlight: 'all' }, text: 'Garis tempat dua sisi bertemu disebut **rusuk**. Lihat rusuk yang menyala oranye satu per satu.' },
      { type: 'text', scene: 'cube_explorer', props: { highlight: 'one', s: 3, unit: 'cm' }, text: 'Kubus punya **12 rusuk**. Semua rusuknya **sama panjang**. Panjang rusuk kita tulis **s**.' },
      { type: 'text', scene: 'cube_explorer', props: { highlight: 'vertices' }, text: 'Titik tempat rusuk-rusuk bertemu disebut **titik sudut**. Kubus punya 8 titik sudut.' },
      {
        type: 'choice', id: 'M1-SE1', scene: 'cube_explorer', props: { highlight: 'one', s: 15, unit: 'cm' },
        text: 'Satu rusuk kotak kado berbentuk kubus panjangnya 15 cm. Bagaimana rusuk yang lain?',
        options: [
          { text: 'Bisa lebih pendek atau lebih panjang.', feedback: 'Pada kubus, semua rusuk sama panjang.' },
          { text: 'Sama, semuanya 15 cm.', correct: true, feedback: 'Tepat. Semua rusuk kubus sama panjang.' },
          { text: 'Dua kali lebih panjang.', feedback: 'Pada kubus, semua rusuk sama panjang.' },
        ],
      },
    ],
  },

  M2: {
    title: 'Makna Volume',
    segments: [
      { type: 'text', scene: 'unit_cube_stack', props: { s: 1, stage: 3 }, text: 'Ini **kubus satuan**. Rusuknya 1 cm. Volumenya **1 cm³** (dibaca: satu sentimeter kubik).' },
      { type: 'text', scene: 'unit_cube_stack', props: { s: 3, stage: 1 }, text: 'Kita jajarkan kubus satuan dalam satu **baris**. Rusuknya 3 cm, jadi ada **3** kubus.' },
      { type: 'text', scene: 'unit_cube_stack', props: { s: 3, stage: 2 }, text: 'Tambah barisnya sampai menjadi satu **lapisan**. Ada 3 baris, masing-masing 3 kubus. 3 × 3 = **9** kubus.' },
      { type: 'text', scene: 'unit_cube_stack', props: { s: 3, stage: 3 }, text: 'Tumpuk lapisannya setinggi 3 cm. 3 lapisan × 9 kubus = **27** kubus. Volume kubus besar = **27 cm³**.' },
      { type: 'text', scene: 'compare_s3', props: { s: 3 }, text: 'Kiri: 3 × 3 = 9, hanya **tiga batang**. Kanan: 3 × 3 × 3 = 27, ruangnya **terisi penuh**. Volume mengisi panjang, lebar, dan tinggi.' },
      {
        type: 'choice', id: 'M2-SE1', scene: 'unit_cube_stack', props: { s: 3, stage: 3 },
        text: 'Temanmu bilang volume kubus berrusuk 3 cm adalah 3 × 3 = 9 cm³. Bagaimana kamu menjelaskannya?',
        options: [
          { text: 'Benar, karena kubus punya 3 ukuran.', feedback: 'Lihat lagi tumpukannya. Berapa lapisan yang ada?' },
          { text: 'Salah. 3 × 3 baru satu lapisan. Ada 3 lapisan, jadi 3 × 3 × 3 = 27 cm³.', correct: true, feedback: 'Tepat. Satu lapisan = 3 × 3. Ada 3 lapisan.' },
          { text: 'Salah, seharusnya 3 + 3 + 3.', feedback: 'Lihat lagi tumpukannya. Berapa lapisan yang ada?' },
        ],
      },
      { type: 'text', scene: 'cube_explorer', props: { highlight: 'one', s: 's', unit: '' }, text: 'Jadi volume kubus = rusuk × rusuk × rusuk.', formula: 'V = s × s × s = s³' },
    ],
  },

  M3: {
    title: 'Rumus V = s³',
    segments: [
      {
        type: 'worked', scene: 'cube_explorer', props: { highlight: 'one', s: 15, unit: 'cm' },
        problem: 'Sebuah kotak kado berbentuk kubus. Panjang rusuknya 15 cm.', ask: 'Berapa volume kotak kado itu?',
        steps: [
          ['Diketahui', 's = 15 cm'],
          ['Rumus', 'V = s × s × s'],
          ['Hitung bertahap', '15 × 15 = 225, lalu 225 × 15 = 3.375'],
          ['Jawab + satuan', 'V = 3.375 cm³ (cm × cm × cm = cm³)'],
        ],
      },
      {
        type: 'completion', scene: 'cube_explorer', props: { highlight: 'one', s: 8, unit: 'cm' },
        problem: 'Sebuah dadu besar berbentuk kubus. Rusuknya 8 cm.', ask: 'Berapa volumenya?',
        rows: [
          { label: 'Diketahui', before: 's =', answer: '8', after: 'cm' },
          { label: 'Hitung', before: '8 × 8 =', answer: '64', after: '' },
          { label: 'Hitung', before: '64 × 8 =', answer: '512', after: '' },
          { label: 'Jawab', before: 'V =', answer: '512', after: 'cm³' },
        ],
      },
      { type: 'text', scene: 'cube_explorer', props: { highlight: 'one', s: 2.5, unit: 'cm' }, text: 'Rusuk desimal? Hitung tanpa koma dulu: 25 × 25 × 25 = 15.625. Ada 3 angka di belakang koma, jadi **15,625 cm³**.' },
    ],
  },

  M4: {
    title: 'Mencari Rusuk dari Volume',
    segments: [
      { type: 'text', scene: 'cube_explorer', props: { highlight: 'one', s: '?', unit: '' }, text: 'Volume sebuah dadu 343 cm³. Berapa rusuknya? Cari bilangan yang dikali **tiga kali** hasilnya 343.' },
      { type: 'text', table: [['1³', '1'], ['2³', '8'], ['3³', '27'], ['4³', '64'], ['5³', '125'], ['6³', '216'], ['7³', '343'], ['8³', '512'], ['9³', '729'], ['10³', '1.000']], text: 'Gunakan tabel bilangan kubik ini.' },
      {
        type: 'worked', scene: 'cube_explorer', props: { highlight: 'one', s: 7, unit: 'cm' },
        problem: 'Volume sebuah dadu 343 cm³.', ask: 'Berapa panjang rusuknya?',
        steps: [
          ['Cari', 's × s × s = 343'],
          ['Coba', '7 × 7 × 7 = 343'],
          ['Jawab', 's = 7 cm, ditulis ∛343 = 7'],
        ],
      },
      {
        type: 'choice', id: 'M4-SE1',
        text: 'Rina menjawab rusuknya 343 : 3 = 114,3 cm. Apa yang keliru?',
        options: [
          { text: 'Tidak ada yang keliru.', feedback: 'Coba cek: 114,3 × 114,3 × 114,3 jauh lebih besar dari 343.' },
          { text: 'Seharusnya dicari bilangan yang dikali tiga kali, bukan dibagi 3.', correct: true, feedback: 'Tepat. 7 × 7 × 7 = 343.' },
        ],
      },
    ],
  },

  M5: {
    title: 'Konversi Satuan Volume',
    segments: [
      { type: 'text', scene: 'conversion_ladder', props: { from: 'm³', to: 'dm³' }, text: 'Setiap **turun satu anak tangga**, kalikan **1.000**. Setiap **naik satu anak tangga**, bagi **1.000**.' },
      { type: 'text', scene: 'unit_cube_stack', props: { s: 10, stage: 3 }, text: 'Kenapa 1.000? Karena 1 dm = 10 cm. Jadi 1 dm³ = 10 × 10 × 10 = **1.000 cm³**.' },
      { type: 'text', scene: 'conversion_ladder', props: { from: 'dm³', to: 'cm³' }, text: 'Ingat: **1 dm³ = 1 liter** dan **1 cm³ = 1 mL**.' },
      {
        type: 'worked', scene: 'conversion_ladder', props: { from: 'm³', to: 'dm³' },
        problem: 'Volume air 1,728 m³.', ask: 'Berapa liter air itu?',
        steps: [
          ['m³ → dm³', 'turun 1 anak tangga: × 1.000'],
          ['Hitung', '1,728 × 1.000 = 1.728 dm³'],
          ['Jawab', '1 dm³ = 1 liter, jadi 1.728 liter'],
        ],
      },
      {
        type: 'completion', scene: 'conversion_ladder', props: { from: 'cm³', to: 'dm³' },
        problem: 'Sebuah wadah berisi 2.500 cm³ air.', ask: 'Berapa liter air itu?',
        rows: [
          { label: 'cm³ → dm³', before: 'naik 1 anak tangga: :', answer: '1000', after: '' },
          { label: 'Hitung', before: '2.500 : 1.000 =', answer: '2,5', after: 'dm³' },
          { label: 'Jawab', before: '', answer: '2,5', after: 'liter' },
        ],
      },
    ],
  },

  M6: {
    title: 'Soal Cerita & Literasi',
    segments: [
      { type: 'text', text: 'Soal cerita kita kerjakan bertahap: **Tandai** → **Diketahui** → **Ditanya** → **Model** → **Hitung** → **Satuan** → **Cek masuk akal**.' },
      { type: 'text', scene: 'fill_or_wrap', props: { mode: 'both' }, text: '**Diisi** air, pasir, atau es berarti **volume**. **Dibungkus** atau **dicat** berarti **luas permukaan**. Cari kata kuncinya dulu.' },
      {
        type: 'worked', scene: 'water_tank', props: { s: 1.2, unit: 'm', fill: 1 },
        problem: 'Pak Budi punya bak air berbentuk kubus. Rusuk bagian dalamnya 1,2 m.', ask: 'Berapa liter air yang dapat ditampung bak itu jika penuh?',
        steps: [
          ['Tandai', '1,2 m = rusuk · liter = yang ditanya'],
          ['Diketahui', 's = 1,2 m'],
          ['Model', 'V = s × s × s'],
          ['Hitung', '1,2 × 1,2 × 1,2 = 1,728 m³'],
          ['Satuan', '1,728 m³ × 1.000 = 1.728 liter'],
          ['Cek', '1 galon = 19 liter → sekitar 91 galon. Masuk akal.'],
        ],
      },
      { type: 'text', scene: 'water_tank', props: { s: 50, unit: 'cm', fill: 0.75 }, text: 'Kalau wadah hanya terisi **sebagian**, hitung volume penuh dulu, lalu kalikan dengan bagian yang terisi. Contoh: ¾ bagian.' },
      {
        type: 'choice', id: 'M6-SE1', scene: 'edge_scaling', props: { factor: 2 },
        text: 'Dina berkata: "Jika rusuk kubus dibuat 2 kali, volumenya juga 2 kali." Bagaimana menurutmu?',
        options: [
          { text: 'Benar.', feedback: 'Lihat kubus kanan: ada 8 kubus kecil, bukan 2.' },
          { text: 'Salah. Panjang, lebar, dan tinggi masing-masing 2 kali, jadi 2 × 2 × 2 = 8 kali.', correct: true, feedback: 'Tepat. Volume menjadi 8 kali.' },
        ],
      },
    ],
  },
};

export const WARMUPS = {
  perkalian: { title: 'Perkalian bertahap', text: 'Kalikan dua angka dulu, lalu kalikan hasilnya dengan angka ketiga. Contoh: 12 × 12 = 144, lalu 144 × 12 = 1.728.' },
  pangkat3: { title: 'Pangkat tiga', text: 'a³ artinya a × a × a, bukan a × 3. Contoh: 4³ = 4 × 4 × 4 = 64.' },
  desimal: { title: 'Perkalian desimal', text: 'Hitung tanpa koma, lalu hitung angka di belakang koma. Contoh: 1,2 × 1,2 → 12 × 12 = 144 → 1,44.' },
  konversi: { title: 'Satuan panjang', text: '1 m = 100 cm dan 1 dm = 10 cm. Contoh: 1,5 m = 1,5 × 100 = 150 cm.' },
};
