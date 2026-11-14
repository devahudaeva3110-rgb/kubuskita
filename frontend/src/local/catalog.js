// Port dari backend/app/content/catalog.py (mode mandiri).
export const MODULES = [
  { id: 'M1', title: 'Mengenal Kubus', est_minutes: 8 },
  { id: 'M2', title: 'Makna Volume', est_minutes: 10 },
  { id: 'M3', title: 'Rumus V = s³', est_minutes: 12 },
  { id: 'M4', title: 'Mencari Rusuk dari Volume', est_minutes: 10 },
  { id: 'M5', title: 'Konversi Satuan Volume', est_minutes: 12 },
  { id: 'M6', title: 'Soal Cerita & Literasi', est_minutes: 15 },
];
export const MODULE_IDS = MODULES.map((m) => m.id);

export const DIAGNOSTIC = [
  { id: 'D1', skill: 'perkalian', prompt: '12 × 12 × 12 = …', answer: 1728 },
  { id: 'D2', skill: 'perkalian', prompt: '25 × 4 = …', answer: 100 },
  { id: 'D3', skill: 'pangkat3', prompt: '4³ = …', answer: 64 },
  { id: 'D4', skill: 'pangkat3', prompt: '5³ = …', answer: 125 },
  { id: 'D5', skill: 'desimal', prompt: '1,2 × 1,2 = …', answer: 1.44 },
  { id: 'D6', skill: 'konversi', prompt: '1,5 m = … cm', answer: 150 },
];
export const SKILLS = ['perkalian', 'pangkat3', 'desimal', 'konversi'];

export const LITERACY_TEST = [
  {
    id: 'L1',
    indicator: 'Mathematical Reasoning',
    title: 'Memilih Bak Penampung Air',
    stem: 'Pak Darto ingin menampung sedikitnya 1.000 liter air hujan. Ia ingin mengeluarkan uang sesedikit mungkin. Pilihan bak (semua berbentuk kubus):',
    list: ['Bak A: rusuk 90 cm, Rp600.000 per bak.', 'Bak B: rusuk 1 m, Rp850.000 per bak.', 'Bak C: rusuk 1,2 m, Rp1.100.000 per bak.'],
    question: 'Bak mana yang sebaiknya dibeli Pak Darto? Jelaskan alasan matematis kamu.',
  },
  {
    id: 'L2',
    indicator: 'Formulating Situations Mathematically',
    title: 'Kolam Ikan Sekolah',
    stem: 'Sekolah membuat kolam ikan berbentuk kubus. Panjang rusuk bagian dalam kolam 1,5 m. Kolam akan diisi air hanya sampai ketinggian 1 m. Di kolam akan dipelihara 20 ekor ikan. Air diambil dari tandon sekolah yang berisi 2.000 liter.',
    list: [],
    question: 'Ubahlah situasi itu menjadi model matematika untuk menentukan apakah air di tandon cukup, kemudian selesaikan.',
  },
  {
    id: 'L3',
    indicator: 'Employing Mathematical Concepts, Facts, and Procedures',
    title: 'Cetakan Es Batu',
    stem: 'Sebuah cetakan es batu memiliki 12 lubang. Setiap lubang berbentuk kubus dengan panjang rusuk 3 cm. Dalam sehari, Bu Sari mengisi penuh cetakan itu sebanyak 5 kali.',
    list: [],
    question: 'Berapa liter air yang diperlukan Bu Sari dalam sehari? Tunjukkan langkah perhitunganmu.',
  },
  {
    id: 'L4',
    indicator: 'Interpreting, Applying, and Evaluating Mathematical Outcomes',
    title: 'Mengisi Bak Mandi',
    stem: 'Sebuah bak mandi berbentuk kubus dengan rusuk bagian dalam 80 cm akan diisi air hingga penuh menggunakan ember berisi 10 liter. Seorang siswa menghitung 80 × 80 × 80 = 512.000, lalu 512.000 : 10 = 51.200. Ia menyimpulkan bak itu harus diisi 51.200 kali ember.',
    list: [],
    question: 'Apakah kamu setuju? Tentukan berapa kali ember yang seharusnya dan jelaskan alasanmu.',
  },
];
export const TEST_KINDS = ['pretest', 'posttest'];
