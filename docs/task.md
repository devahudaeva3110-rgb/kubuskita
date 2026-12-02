# Task — KubusKita

Status: `[ ]` belum · `[~]` berjalan · `[x]` selesai. ID tugas dipakai di pesan commit (mis. `T2.3: scoring koma desimal`).

## Fase 0 — Analisis & Dokumen (ADDIE: Analysis) ✅
- [x] 0.1 Wawancara informan S01 dan peta cognitive load ([analisis-kebutuhan.md](analisis-kebutuhan.md))
- [x] 0.2 Dokumen perancangan (PRD, arsitektur, desain, API, database, dst.)
- [x] 0.3 Kisi-kisi materi + contoh materi
- [ ] 0.4 Kirim kisi-kisi materi ke Pak Aan → terima kisi-kisi soal pretest/posttest
- [ ] 0.5 (Disarankan) Wawancara S02/S03; perbarui analisis-kebutuhan.md
- [x] 0.6 Perbaiki inkonsistensi PDF wawancara (kelas sasaran VIII, bagian F, label "simulasi")

## Fase 1 — Persiapan lingkungan
- [x] 1.1 Install Node.js LTS, npm, Git; cek `node -v`, `npm -v`, `python --version`
- [ ] 1.2 `git init`, `.gitignore` (node_modules, .venv, .env, kode_*.csv)
- [ ] 1.3 Buat akun & proyek Supabase, Render, Vercel
- [x] 1.4 Scaffold `frontend/` (Vite React JS) dan `backend/` (FastAPI)

## Fase 2 — Backend Python (FastAPI)
- [x] 2.1 `config.py`, `main.py`, CORS, `/health`
- [~] 2.2 Migrasi (file siap: supabase/migrations/001_init.sql; jalankan di Supabase) `001_init.sql` di Supabase
- [x] 2.3 `scoring.py`: parser angka Indonesia + toleransi + pytest
- [x] 2.4 `misconceptions.py`: MC-S3, S2, LP, UNIT10, DEC, INC, RUSUK, ROOT + pytest
- [x] 2.5 `item_generator.py`: isi templat dari parameter + hitung kunci tiap langkah
- [x] 2.6 Auth kode siswa: hash, JWT, rate limit
- [x] 2.7 Router: diagnostic, modules, items, attempts (+batch), hints, solution
- [x] 2.8 Router: progress, effort, self-explanations; aturan fading (`pathing.py`)
- [x] 2.9 Skrip: `generate_codes.py`, `import_items.py`, `export_csv.py`, `delete_student.py`
- [ ] 2.10 Deploy ke Render

## Fase 3 — Frontend JavaScript (React + Vite)
- [x] 3.1 Token desain (`tokens.css`), font, tata letak dasar (header/area visual/teks/footer)
- [x] 3.2 Router + AuthContext + klien API (+ layar "Menyiapkan aplikasi…")
- [x] 3.3 Layar Login (format kode otomatis)
- [x] 3.4 Cek Kesiapan + kartu pemanasan
- [x] 3.5 Beranda: peta modul + "Lanjutkan belajar"
- [x] 3.6 Pemutar materi bersegmen (Lanjut/Ulangi, progres titik)
- [x] 3.7 Komponen: NumberPad, StepChecklist, MarkableText, HintSheet, FeedbackCard, EffortScale
- [x] 3.8 Layar Latihan + Pemecah Soal Cerita Bertahap
- [x] 3.9 Ringkasan set + skala usaha mental
- [~] 3.10 PWA: manifest, ikon, service worker ✔ · antrean jawaban offline (IndexedDB) belum
- [x] 3.11 Deploy ke Vercel
- [x] 3.14 Tutor AI interaktif berbasis RMT (Gemini gratis + model cadangan; beranda, materi, latihan; dikunci pada materi; 20 test + evaluasi langsung 18 situasi) — lihat [tutor-ai.md](tutor-ai.md)
- [x] 3.13 APK Android offline (Capacitor 6): `apk/KubusKita.apk`, skrip `buat-apk.bat`
- [x] 3.12 Mode mandiri di browser bila backend tidak tersedia (`frontend/src/local/`, 43 test)

## Fase 4 — Three.js
- [x] 4.1 `createStage` (renderer bersama, render on-demand, dispose, fallback)
- [x] 4.2 `cube_explorer` (sorot rusuk)
- [x] 4.3 `unit_cube_stack` (InstancedMesh, tahap baris/lapisan/tumpukan)
- [x] 4.4 `compare_s3`
- [x] 4.5 `water_tank` (slider tinggi air)
- [x] 4.6 `conversion_ladder` + kubus 1 dm³ = 1.000 cm³
- [x] 4.7 `edge_scaling`
- [x] 4.8 SVG fallback tiap adegan; uji fps di HP murah

## Fase 5 — Konten
- [x] 5.1 Tulis segmen M0–M6 (JSON) sesuai [contoh-materi.md](contoh-materi.md)
- [x] 5.2 Templat soal: ≥ 4 per modul, M6 ≥ 8 dengan 5 konteks berbeda
- [x] 5.3 Petunjuk 3 tingkat + pembahasan untuk setiap templat
- [x] 5.4 Masukkan instrumen pretest/posttest dari Pak Aan (kind = `pretest`/`posttest`)
- [ ] 5.5 Review dengan checklist [pedoman-konten.md](pedoman-konten.md)

## Fase 6 — Uji & Evaluasi (ADDIE: Implementation & Evaluation)
- [~] 6.1 Test otomatis hijau: pytest 82 ✔, Vitest 10 ✔, Playwright E2E belum
- [ ] 6.2 Validasi ahli materi & media → revisi
- [ ] 6.3 Uji perorangan (3 siswa) → revisi
- [ ] 6.4 Uji kelompok kecil → revisi
- [ ] 6.5 Uji lapangan + ekspor data + analisis N-gain & beban kognitif
- [ ] 6.6 Hapus/anonimkan data sesuai [privasi-keamanan.md](privasi-keamanan.md)

## Urutan pengerjaan yang disarankan
`1 → 2.1–2.5 → 3.1–3.3 → 4.1–4.3 → 3.6 → 2.6–2.8 → 3.7–3.9 → 5 → 4.4–4.7 → 3.10 → deploy → 6`
Prinsip: buat satu **irisan vertikal** dulu (Login → M2 dengan 3D → 1 set latihan M3) sebelum melebar.
