# Pengujian & Evaluasi — KubusKita

Dua bagian: **(A) pengujian perangkat lunak** dan **(B) evaluasi penelitian ADDIE** (tahap Implementation & Evaluation).

## A. Pengujian perangkat lunak
| Jenis | Alat | Cakupan wajib |
|---|---|---|
| Unit backend | pytest | `scoring.py` (normalisasi koma, toleransi), `misconceptions.py` (semua kode MC), `item_generator.py` (parameter dalam rentang, kunci benar), `pathing.py` (aturan fading) |
| API | pytest + httpx `TestClient` | login benar/salah/rate limit; alur next item → attempt → solution; 401 tanpa token |
| Unit frontend | Vitest + Testing Library | `MarkableText`, `StepChecklist`, parser angka Indonesia, antrean offline |
| E2E | Playwright (emulasi Pixel 5) | Login → diagnostik → M2 → set latihan → skala usaha |
| Performa | Lighthouse (mobile) | Performance ≥ 80, PWA installable, Accessibility ≥ 90 |
| Perangkat nyata | ≥ 2 HP Android (RAM 2–3 GB dan 4 GB+) | 3D ≥ 30 fps, fallback SVG, offline |

Aturan input angka: aplikasi memakai **papan angka sendiri** (0–9, `,`, hapus) sehingga desimal selalu koma. Titik (bila ditempel/diketik dari keyboard luar) selalu dianggap pemisah ribuan.

Contoh kasus uji kunci (`tests/test_misconceptions.py`):
| s | Jawaban siswa | Hasil yang diharapkan |
|---|---|---|
| 5 | `125` | benar |
| 5 | `15` | MC-S3 |
| 5 | `25` | MC-S2 |
| 5 | `150` | MC-LP |
| 2,5 | `15,625` | benar |
| 12 | `1.728` / `1728` | benar (titik = pemisah ribuan) |
| 1,2 m → L | `17,28` | MC-UNIT10 |
| 1,2 m → L | `1,728` | MC-INC |

## B. Evaluasi penelitian
| Tahap | Kegiatan | Instrumen | Output |
|---|---|---|---|
| Validasi ahli | Ahli materi (mis. Pak Aan) & ahli media menilai | Lembar validasi skala 1–4; Aiken's V | Revisi produk |
| Uji perorangan | 3 siswa (kemampuan rendah/sedang/tinggi), *think-aloud* | Catatan observasi, wawancara singkat | Daftar masalah keterbacaan & navigasi |
| Uji kelompok kecil | 6–10 siswa | SUS (versi Indonesia), skala usaha mental, log aplikasi | Kepraktisan, revisi |
| Uji lapangan | 1 kelas VIII | Pretest–posttest literasi (dari Pak Aan), log aplikasi, kuesioner CL | N-gain, tren usaha mental, frekuensi miskonsepsi |

### Indikator keberhasilan (selaras dengan PRD §2)
- Validitas: rata-rata skor ahli ≥ 3,0 dari 4 (kategori valid).
- Kepraktisan: SUS ≥ 68.
- Keefektifan: N-gain literasi ≥ 0,3.
- Beban kognitif: rata-rata rating usaha mental pada set M6 akhir < set M6 awal; frekuensi MC-S3 < 10%.

### Analisis log (skrip `export_csv.py`)
- Akurasi per proses literasi (merumuskan / menerapkan / menafsirkan).
- Jumlah petunjuk per soal dari waktu ke waktu (indikasi kemandirian, GL3).
- Proporsi siswa yang memakai Tandai Info dan hubungannya dengan ketepatan langkah "Diketahui".
