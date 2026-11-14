# Design — KubusKita

Panduan visual dan interaksi. **Aturan utama: setiap elemen di layar harus membantu siswa memahami volume kubus. Selain itu, buang.** (Temuan T-09, T-16; prinsip P-05 Coherence.)

## 1. Prinsip UI ↔ Cognitive Load
| Prinsip | Wujud di UI | Larangan |
|---|---|---|
| P-01 Segmenting | Satu ide per layar; teks ≤ 40 kata; progres titik di atas | Halaman panjang yang perlu digulir |
| P-03 Signaling | **Rusuk = oranye**; kalimat tanya ditebalkan dalam kotak "Yang ditanya" | Warna untuk hiasan |
| P-04 Spatial contiguity | Gambar/3D di atas, teks tepat di bawahnya, label menempel pada objek | Legenda terpisah, gambar di layar lain |
| P-05 Coherence | Latar polos, ikon garis sederhana | Maskot, kartun, musik latar, konfeti |
| P-06 Learner pacing | Tombol **Lanjut** dan **Ulangi** selalu ada; animasi bisa dijeda | Auto-advance, timer yang terlihat |
| P-07 Fading | Contoh lengkap → contoh berlubang → mandiri | Langsung soal tanpa contoh |

## 2. Token desain
```css
:root {
  /* Warna netral */
  --bg: #F7F8FA;        --surface: #FFFFFF;   --text: #1C2430;
  --text-muted: #5B6675; --border: #DDE2E8;
  /* Warna bermakna (dipakai konsisten di 2D dan 3D) */
  --primary: #1F5FBF;   /* tombol utama, tautan */
  --edge: #E8740C;      /* RUSUK — satu-satunya oranye di aplikasi */
  --unit-cube: #7FA7E0; /* kubus satuan */
  --water: #4FB3C9;     /* air pada bak/akuarium */
  --ok: #1E8E4F;  --ok-bg: #E6F4EC;
  --err: #C0392B; --err-bg: #FBEAEA;
  --hint: #7A5AF8; --hint-bg: #F1EDFF;
  /* Tipografi */
  --font: "Nunito", system-ui, sans-serif;
  --fs-body: 16px; --fs-lg: 18px; --fs-h2: 20px; --fs-h1: 24px; --fs-math: 22px;
  --lh: 1.5;
  /* Ruang & bentuk */
  --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-6: 24px;
  --radius: 12px; --tap: 48px;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #12161C; --surface: #1B2129; --text: #E8ECF1; --text-muted: #A3AEBB; --border: #2C343F;
  }
}
```
- Kontras teks ≥ 4,5:1 di kedua tema. Oranye rusuk tetap sama di kedua tema.
- Angka dan rumus memakai `font-variant-numeric: tabular-nums` dan ukuran `--fs-math`.
- Format angka Indonesia: `3.375 cm³`, `1,728 m³`. Pangkat memakai superskrip asli (`cm³`).

## 3. Tata letak (portrait 360×640 dp)
```
┌──────────────────────────────┐
│ ←  Makna Volume      ● ● ○ ○ │  header 56dp: kembali, judul, progres segmen
├──────────────────────────────┤
│                              │
│      [ Area visual / 3D ]    │  ±45% tinggi layar
│        (putar · jeda)        │
├──────────────────────────────┤
│ Teks ≤ 40 kata, rata kiri.   │  area teks
│ ┌──────────────────────────┐ │
│ │ ❓ Yang ditanya: …       │ │  kotak signaling
│ └──────────────────────────┘ │
├──────────────────────────────┤
│  [↺ Ulangi]     [ Lanjut → ] │  footer 72dp, ibu jari mudah menjangkau
└──────────────────────────────┘
```

## 4. Layar utama
| Layar | Isi | Catatan beban |
|---|---|---|
| Login | Logo kubus garis, satu kolom kode (huruf besar otomatis, tanda `-` otomatis), tombol Masuk | Pesan galat spesifik: "Kode terdiri dari 7 karakter, contoh 8A-M4KP" |
| Cek Kesiapan | 6 soal, satu per layar, tanpa nilai ditampilkan | Bingkai: "Ini bukan ujian" |
| Beranda | Kartu "Lanjutkan belajar" + peta modul vertikal M0–M6 | Maksimal 1 rekomendasi aktif |
| Materi | Pola tata letak §3 | Teks muncul setelah visual siap |
| Lab 3D | Kanvas penuh + slider rusuk (1–6) + tombol mode | Kontrol ≤ 3 sekaligus |
| Contoh soal | Langkah ditampilkan satu per satu; versi berlubang punya kotak isian | Langkah sebelumnya tetap terlihat (ringkas) |
| Latihan | Soal + *Checklist* langkah + isian | Satu soal per layar; 3–5 soal per set |
| Pemecah Soal Cerita | Teks soal dengan token bisa diketuk → *bottom sheet* label | Lihat §5 |
| Umpan balik | Kartu hijau/merah di bawah isian, tidak menutupi soal | Menjelaskan **mengapa**, bukan hanya benar/salah |
| Petunjuk | *Bottom sheet* ungu, 3 tingkat | Tidak mengurangi nilai yang terlihat siswa |
| Usaha Mental | Skala 1–9 dengan 5 ikon wajah + angka | Satu ketukan, wajib, tanpa teks panjang |
| Ringkasan | 3 poin: yang sudah dikuasai, 1 hal untuk diulang, tombol lanjut | Tanpa skor perbandingan dengan teman |

## 5. Komponen kunci
**StepChecklist** (T-03): daftar langkah vertikal yang menempel di atas isian.
```
✔ Tandai info penting
✔ Diketahui: s = 1,2 m
● Hitung volume (m³)      ← langkah aktif
○ Ubah ke liter
○ Cek: masuk akal?
```
**MarkableText** (T-06): token angka/satuan bergaris bawah putus-putus. Diketuk → pilih label `Rusuk | Satuan | Ditanya | Bukan penting`. Token berlabel mendapat warna latar sesuai label (rusuk = oranye muda).

**HintSheet** (T-13): tombol "Butuh bantuan?" → tingkat 1 (pertanyaan pemantik) → "Masih bingung" → tingkat 2 → tingkat 3.

**FeedbackCard**: ikon + 1 kalimat inti + tombol "Lihat kenapa" yang membuka pembahasan langkah atau adegan 3D pembanding.

**NumberPad**: papan angka sendiri (0–9, `,`, ⌫) pengganti keyboard HP agar layar tidak tertutup dan desimal selalu koma. Tombol satuan (`cm³`, `L`) muncul hanya di langkah yang menanyakan satuan.

**EffortScale**: 9 tombol bulat berangka; label hanya di ujung: "Sangat ringan" dan "Sangat berat".

## 6. Gerak & 3D
- Durasi transisi UI 150–200 ms; tanpa *bounce*.
- Animasi 3D bertahap (baris → lapisan → tumpukan), tiap tahap berhenti dan menunggu **Lanjut**.
- `prefers-reduced-motion`: animasi diganti perpindahan instan per tahap.
- Kamera awal isometrik (azimut 35°, elevasi 25°); putar dengan satu jari, tanpa *pinch zoom* di mode materi.

## 7. Suara & bahasa UI
- Sapaan "kamu", kalimat aktif, ≤ 15 kata per kalimat.
- Umpan balik salah tidak menyalahkan: "Belum tepat. Coba lihat rusuknya lagi." (bukan "Salah!").
- Detail di [pedoman-konten.md](pedoman-konten.md).

## 8. Ikon & aset
- Ikon garis 24 px (Lucide, dibundel lokal); ikon aplikasi: kubus isometrik oranye-biru.
- Tidak ada foto stok atau ilustrasi kartun.
- Setiap adegan 3D punya SVG fallback di `public/fallback/`.
