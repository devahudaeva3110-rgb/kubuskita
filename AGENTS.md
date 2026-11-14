# AGENTS.md — Panduan untuk AI Coding Agent

Berkas ini dibaca oleh AI coding agent (Claude Code, dll.) sebelum mengubah kode KubusKita.

## Konteks proyek
PWA *mobile-first* untuk belajar **Volume Kubus** (SMP Kelas VIII), berbasis prinsip **Cognitive Load** dan bertujuan meningkatkan **Literasi Matematika**. Baca dulu: [docs/prd.md](docs/prd.md), [docs/analisis-kebutuhan.md](docs/analisis-kebutuhan.md), [docs/architecture.md](docs/architecture.md).

## Stack (wajib)
- **Frontend:** JavaScript (bukan TypeScript), React 18, Vite, React Router, Three.js murni (`three@0.160.0`), vite-plugin-pwa. CSS biasa dengan token di `src/styles/tokens.css`. Tanpa Tailwind/UI kit.
- **Backend:** Python 3.12+, FastAPI, Pydantic v2, httpx (REST API Supabase), PyJWT, pytest.
- **Database:** Supabase Postgres. Frontend **tidak boleh** mengakses Supabase langsung.

## Perintah
| Tugas | Perintah |
|---|---|
| Backend dev | `cd backend && uvicorn app.main:app --reload` |
| Backend test | `cd backend && pytest -q` |
| Frontend dev | `cd frontend && npm run dev` |
| Frontend test | `cd frontend && npm test` |
| Frontend build | `cd frontend && npm run build` |
| E2E | `cd frontend && npx playwright test` |

## Aturan cognitive load (tidak boleh dilanggar)
Setiap perubahan UI/konten harus memenuhi aturan ini. Bila sebuah permintaan bertentangan dengannya, tanyakan dulu.
1. Satu ide per layar; teks ≤ 40 kata per layar.
2. Gambar/3D dan teks yang berkaitan selalu di layar yang sama.
3. Tidak ada auto-advance; setiap langkah punya **Lanjut** dan **Ulangi**.
4. Tidak ada dekorasi: maskot, kartun, konfeti, musik, animasi hiasan, papan peringkat.
5. Warna oranye `--edge` **hanya** untuk rusuk.
6. Set latihan 3–5 soal.
7. Umpan balik menjelaskan *mengapa* dan tidak menyalahkan.
8. Fitur baru harus merujuk ke temuan `T-xx` di analisis-kebutuhan.md; bila tidak ada, jangan dibuat.

## Konvensi kode
- Semua teks yang terlihat siswa dalam **Bahasa Indonesia** sesuai [docs/pedoman-konten.md](docs/pedoman-konten.md). Nama variabel/fungsi dalam bahasa Inggris.
- Format angka Indonesia (koma desimal, titik ribuan) lewat satu util: `frontend/src/lib/number.js` dan `backend/app/services/numbers.py`.
- Logika penilaian & kunci jawaban **di backend**. Pengecualian: **mode mandiri** (`frontend/src/local/`) adalah salinan JavaScript dari logika backend yang dipakai bila backend tidak tersedia. Setiap perubahan templat soal/penilaian di `backend/app/services/` **wajib** disalin ke `frontend/src/local/` (dan sebaliknya), lalu kedua test suite dijalankan.
- Three.js dimuat dengan `import()` dinamis; setiap adegan wajib punya `dispose()` dan SVG fallback.
- Komponen React: function component + hooks; satu komponen per berkas.
- Python: type hints, fungsi murni di `services/` agar mudah diuji.
- Setiap fungsi di `services/` wajib punya test pytest.

## Privasi (wajib)
- Jangan pernah menulis nama siswa asli di kode, seed, test, komentar, atau commit. Pakai alias "Siswa 01" dan kode demo `8A-TEST`.
- Jangan commit `.env`, kunci Supabase, atau berkas `kode_*.csv`.

## Alur kerja
- Ambil tugas dari [docs/task.md](docs/task.md); tandai `[~]` saat dikerjakan dan `[x]` saat selesai.
- Pesan commit: `T<id>: <ringkasan>` (mis. `T2.4: deteksi miskonsepsi MC-S3`).
- Bila mengubah kontrak API, perbarui [docs/api.md](docs/api.md) di commit yang sama.
- Sebelum menyatakan selesai: test lulus, build lulus, tidak ada galat di console.
