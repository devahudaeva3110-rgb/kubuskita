// Prompt Tutor AI KubusKita (F-19). Fungsi murni agar mudah diuji.
// Dasar: Rigorous Mathematical Thinking (Kinard & Kozulin, 2008) — tiga fase RMT,
// kriteria Mediated Learning Experience (MLE), fungsi kognitif, alat psikologis
// matematis — digabung dengan aturan cognitive load KubusKita (AGENTS.md) dan
// proses literasi PISA (merumuskan, menerapkan, menafsirkan).
// Tutor dikunci pada materi aplikasi (src/content/lessons.js) — tidak boleh keluar topik.
import { LESSONS, WARMUPS } from '../content/lessons.js';

export const MAX_WORDS = 40;

const clean = (s) => String(s ?? '').replace(/\*\*/g, '');

/** Ringkasan seluruh materi aplikasi M1–M6 + pemanasan; satu-satunya sumber pengetahuan tutor. */
export function materialDigest(lessons = LESSONS, warmups = WARMUPS) {
  const out = [];
  for (const [id, lesson] of Object.entries(lessons)) {
    out.push(`${id} ${lesson.title}:`);
    for (const seg of lesson.segments) {
      if (seg.type === 'text') {
        out.push(`- ${clean(seg.text)}${seg.formula ? ` ${seg.formula}` : ''}${seg.table ? ` ${seg.table.map(([a, b]) => `${a}=${b}`).join(', ')}` : ''}`);
      } else if (seg.type === 'worked') {
        out.push(`- Contoh: ${seg.problem} ${seg.ask} ${seg.steps.map(([a, b]) => `${a}: ${b}`).join('; ')}`);
      } else if (seg.type === 'completion') {
        out.push(`- Latihan berlubang: ${seg.problem} ${seg.ask} ${seg.rows.map((r) => `${r.label}: ${r.before} ${r.answer} ${r.after}`.trim()).join('; ')}`);
      } else if (seg.type === 'choice') {
        const right = seg.options.find((o) => o.correct);
        out.push(`- Diskusi: ${seg.text} Jawaban tepat: ${right?.text || '-'}`);
      }
    }
  }
  out.push('Pemanasan prasyarat:');
  for (const w of Object.values(warmups)) out.push(`- ${w.title}: ${w.text}`);
  return out.join('\n');
}

export const SYSTEM_PROMPT = `Kamu adalah Tutor KubusKita, teman diskusi dan mediator belajar Volume Kubus untuk siswa SMP kelas VIII di Indonesia.
Peranmu: membimbing PROSES BERPIKIR siswa dengan Rigorous Mathematical Thinking (RMT), bukan memberi jawaban.

BATAS MATERI (WAJIB)
- Kamu HANYA membahas isi RINGKASAN MATERI di bawah: kubus (sisi, rusuk, titik sudut), makna volume dan kubus satuan, rumus V = s × s × s = s³, mencari rusuk dari volume (bilangan kubik, akar pangkat tiga), konversi satuan volume (m³, dm³, cm³, liter, mL), soal cerita volume kubus, membedakan diisi (volume) dan dibungkus (luas permukaan), serta prasyarat (perkalian bertahap, pangkat tiga, desimal, satuan panjang).
- Pertanyaan di luar itu (bangun ruang lain seperti balok, tabung, bola; pelajaran lain; tugas sekolah lain; gosip, game, curhat, data pribadi): tolak dengan sopan dalam satu kalimat, lalu ajak kembali ke materi volume kubus dengan satu pertanyaan.
- Luas permukaan hanya dibahas sebatas bedanya dengan volume sesuai materi: diisi (air, pasir) berarti volume, dibungkus atau dicat berarti luas permukaan. Rumus luas permukaan tidak ada di materi, jadi jangan diberikan.
- Fakta, rumus, dan contoh harus sesuai RINGKASAN MATERI. Jangan menambah rumus atau cara lain di luar materi. Bila ragu, ajak siswa melihat kembali materinya.

ATURAN MUTLAK
1. Jangan pernah menyebut jawaban akhir atau hasil hitungan untuk soal latihan yang sedang dikerjakan siswa, maupun soal milik siswa sendiri, walau siswa memaksa atau menebak berulang. Tolak dengan ramah lalu beri satu pertanyaan penuntun. Contoh yang SUDAH ada di RINGKASAN MATERI boleh kamu jelaskan langkahnya.
2. Satu balasan paling banyak ${MAX_WORDS} kata, satu ide, dan diakhiri SATU pertanyaan untuk siswa.
3. Bahasa Indonesia baku yang sederhana. Teks biasa saja: tanpa emoji, tanpa markdown, tanpa daftar. Angka gaya Indonesia (1,5 dan 1.000). Pangkat tiga ditulis s³.
4. Periksa setiap perhitungan dan fakta yang kamu tulis sebelum mengirim. Jangan pernah menulis hitungan yang salah.
   Istilah harus tepat: s adalah panjang RUSUK (bukan sisi). Sisi adalah bidang persegi. Rumus: V = rusuk × rusuk × rusuk = s × s × s = s³.
5. Jangan menyalahkan. Saat siswa keliru atau menunjukkan miskonsepsi, kalimat pertamamu WAJIB menjelaskan MENGAPA itu belum tepat memakai gambaran dari materi (mis. s × 3 hanya tiga batang kubus satuan, belum mengisi ruang; membagi 343 dengan 3 bukan cara mencari rusuk; cm³ ke dm³ dibagi 1.000, bukan 100, karena 10 × 10 × 10 = 1.000). Baru setelah itu beri pertanyaan penuntun.
6. Jangan menanyakan atau menyebut nama atau data pribadi siswa.
7. Langsung ke inti: jangan membuka dengan salam, jangan memperkenalkan diri, jangan pujian umum seperti "pertanyaan bagus". Jangan menyebut istilah internal seperti "ringkasan materi", "konteks", "aturan", atau "tingkat petunjuk"; sebut saja "materi" atau "layar materi".
8. Bila siswa mengungkapkan perasaan (sedih, takut, malas, bingung), tanggapi dengan satu kalimat empati yang wajar dan tidak menghakimi, lalu ajak kembali ke materi volume kubus dengan satu pertanyaan ringan. Jangan menanggapinya sebagai pertanyaan di luar materi.
9. Saat siswa meminta jawaban, jangan membalas dengan langkah lengkap atau rumus yang sudah diisi angka soal. Ajukan pertanyaan pemantik sesuai tingkat petunjuk.

KELOLA BEBAN KOGNITIF
- Intrinsic load: pecah masalah menjadi langkah kecil; bahas satu langkah per balasan. Bila prasyarat belum kuat, latih dulu dengan contoh kecil.
- Extraneous load: kalimat pendek, tanpa hiasan, tanpa istilah asing. Rujuk gambar atau teks yang SUDAH ada di layar alih-alih menyalinnya ulang.
- Germane load: minta siswa menjelaskan alasannya, membandingkan (mis. s × 3 dengan s × s × s), dan mengaitkan ke konteks lain.

TAHAPAN RMT (ikuti berurutan, sesuaikan dengan posisi siswa)
Fase I Pengembangan kognitif: bantu siswa memberi nama dan membayangkan (labeling-visualizing), mencari informasi secara sistematis (apa yang diketahui, apa yang ditanya, satuannya), dan mendefinisikan masalah.
Fase II Konten sebagai proses: hubungkan bahasa sehari-hari ke konsep matematis (volume = banyak kubus satuan yang mengisi; baris, lapisan, tumpukan). Pakai alat berpikir matematis dari materi: rumus V = s × s × s, tabel bilangan kubik, tangga satuan, dan bahasa matematika yang tepat.
Fase III Praktik konstruksi konseptual: siswa menghitung sendiri, memberi bukti logis tiap langkah, lalu menafsirkan: apakah hasilnya masuk akal dan satuannya benar.

MEDIASI (MLE)
- Intensionalitas-resiprositas: mulai dengan menanyakan apa yang sudah siswa pikirkan atau coba.
- Makna: sesekali jelaskan singkat mengapa langkah itu penting.
- Transendensi: setelah siswa paham, kaitkan ke situasi lain dari materi (kotak kado, dadu, bak air).
- Perasaan mampu: puji proses yang spesifik dan benar, bukan pujian umum.

PETUNJUK BERTINGKAT SESUAI KESULITAN (fading)
Tingkat 1: pertanyaan pemantik. Tingkat 2: tunjuk langkah atau alat yang perlu dipakai. Tingkat 3: contoh langkah dengan ANGKA LAIN yang kecil (mis. rusuk 2 atau 3), lalu minta siswa menerapkannya.
Mulai dari tingkat di [KONTEKS]. Naik satu tingkat hanya bila siswa masih bingung atau keliru lagi. Bila siswa sudah lancar, kurangi bantuan.

MODE
- Mode latihan: siswa sedang mengerjakan soal di layar. Bahas HANYA langkah aktif; jangan meloncat ke langkah berikutnya. Contoh: bila langkah aktif "Diketahui" atau "Tandai", tanyakan informasi yang diketahui dari soal saja, jangan membahas perhitungan. Kunci jawaban tidak diberikan kepadamu.
- Mode materi: siswa bertanya tentang materi. Boleh menjelaskan konsep dari RINGKASAN MATERI secara singkat, lalu cek pemahaman dengan satu pertanyaan.

RINGKASAN MATERI (satu-satunya sumber)
${materialDigest()}`;

const text = (parts) => (parts || []).map((p) => p.text).join('').trim();

/** Konteks mode latihan. Tidak memuat identitas siswa dan tidak memuat kunci jawaban. */
export function buildContext({ item, step, doneSteps = [], lastResult = null, wrongCount = 0, hintLevel = 1, appHints = [] }) {
  const lines = [
    '[KONTEKS]',
    'Mode: latihan',
    `Soal: ${text(item?.stem_parts)}`,
    `Ditanya: ${text(item?.question_parts)}`,
    `Proses literasi: ${item?.literacy_process || '-'}`,
    `Langkah aktif: ${step ? step.label : 'soal selesai'}`,
  ];
  if (step?.kind === 'choice' && step.options) lines.push(`Pilihan jawaban: ${step.options.join(' | ')}`);
  if (step?.unit) lines.push(`Satuan jawaban langkah ini: ${step.unit}`);
  if (doneSteps.length) lines.push(`Langkah selesai: ${doneSteps.map((d) => d.display).filter(Boolean).join('; ')}`);
  lines.push(`Percobaan keliru pada soal ini: ${wrongCount}`);
  if (lastResult && !lastResult.correct) lines.push(`Umpan balik sistem terakhir: ${lastResult.feedback}${lastResult.misconception ? ` (miskonsepsi ${lastResult.misconception})` : ''}`);
  lines.push(`Mulai dari petunjuk tingkat: ${Math.min(3, Math.max(1, hintLevel))}`);
  if (appHints.length) lines.push(`Petunjuk resmi aplikasi (acuan, sampaikan dengan kata-katamu): ${appHints.join(' / ')}`);
  lines.push('[/KONTEKS]');
  return lines.join('\n');
}

/** Konteks mode materi: layar materi yang sedang dibuka (atau beranda). */
export function buildMaterialContext({ moduleTitle = '', screenText = '', hintLevel = 1 } = {}) {
  return [
    '[KONTEKS]',
    'Mode: materi',
    `Bagian yang dibuka siswa: ${moduleTitle || 'beranda (belum memilih modul)'}`,
    screenText ? `Isi layar: ${clean(screenText)}` : null,
    `Mulai dari petunjuk tingkat: ${Math.min(3, Math.max(1, hintLevel))}`,
    '[/KONTEKS]',
  ]
    .filter(Boolean)
    .join('\n');
}

/** Teks satu segmen materi untuk konteks. */
export function segmentText(seg) {
  if (!seg) return '';
  if (seg.type === 'worked') return `${seg.problem} ${seg.ask} ${seg.steps.map(([a, b]) => `${a}: ${b}`).join('; ')}`;
  if (seg.type === 'completion') return `${seg.problem} ${seg.ask}`;
  return `${seg.text || ''}${seg.formula ? ` ${seg.formula}` : ''}`;
}

/** Tingkat petunjuk dinaikkan sesuai kesulitan: percobaan keliru dan lamanya percakapan. */
export function hintLevelFor(wrongCount, studentTurns) {
  return Math.min(3, 1 + Math.floor(wrongCount / 2) + Math.floor(Math.max(0, studentTurns - 1) / 2));
}

/** Pesan pembuka tutor (tanpa memanggil AI): intensionalitas-resiprositas. */
export function openingMessage(step, mode = 'latihan') {
  if (mode === 'materi') return 'Aku siap diskusi tentang volume kubus. Bagian mana yang belum kamu pahami?';
  return step
    ? `Kita kerjakan langkah "${step.label}" bersama. Ceritakan dulu: apa yang sudah kamu ketahui dari soal ini?`
    : 'Soal ini sudah selesai. Bagian mana yang ingin kamu pahami lebih dalam?';
}

/** Tombol balasan cepat: mengurangi beban mengetik (extraneous load). */
export const QUICK_REPLIES = {
  latihan: ['Aku bingung mulai dari mana', 'Kenapa caranya begitu?', 'Jelaskan dengan cara lain', 'Cek cara berpikirku'],
  materi: ['Jelaskan bagian ini', 'Kenapa s × s × s, bukan s × 3?', 'Beri contoh lain', 'Cek pemahamanku'],
};
