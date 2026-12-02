# KubusKita 🧊

Aplikasi web *mobile-first* (PWA, bisa dipasang di HP Android) untuk belajar **Volume Kubus** bagi siswa **SMP Kelas VIII**.
Dirancang dengan pengelolaan **Cognitive Load** berdasarkan wawancara siswa, untuk meningkatkan **Literasi Matematika**.

> Proyek mata kuliah Algoritma dan Pemrograman — Pendidikan Matematika. Model pengembangan: **ADDIE**.

## Fitur utama
- **Lab 3D (Three.js):** kubus satuan ditumpuk baris → lapisan → tumpukan, sehingga terlihat kenapa `V = s × s × s`, bukan `s × 3`.
- **Materi bersegmen:** satu ide per layar, siswa sendiri yang mengatur tempo (Lanjut/Ulangi).
- **Pemecah Soal Cerita Bertahap:** Tandai info → Diketahui → Ditanya → Model → Hitung → Satuan → Cek masuk akal.
- **Tandai Info:** ketuk angka penting di soal cerita, seperti melingkari di kertas.
- **Umpan balik cerdas:** mengenali miskonsepsi (mis. `s × 3`, salah konversi liter) dan menjelaskan alasannya.
- **Petunjuk bertingkat** yang makin berkurang seiring siswa makin mahir.
- **Set latihan pendek** (3–5 soal) dengan konteks nyata: kotak kado, bak air, akuarium.
- **Login dengan kode siswa**, tanpa email atau kata sandi.

## Aplikasi Android (APK)
File siap pasang: **`apk/KubusKita.apk`** (offline, tanpa server). Cara memasang dan membuat ulang: [docs/apk-android.md](docs/apk-android.md).

## Tutor AI
Chatbot tanya jawab berbasis *Rigorous Mathematical Thinking* di beranda, layar materi, dan latihan. Hanya membahas materi volume kubus, tidak memberi jawaban akhir; butuh internet dan kunci API gratis (Gemini). Detail: [docs/tutor-ai.md](docs/tutor-ai.md).

## Mode mandiri
Tanpa backend (mis. `VITE_API_BASE_URL` belum diisi di Vercel), aplikasi tetap berjalan penuh di browser: login dengan kode format `8A-XXXX` (mis. `8A-TEST`), progres tersimpan di perangkat. Untuk pengumpulan data penelitian, pakai backend. Detail: [docs/architecture.md §9](docs/architecture.md).

## Teknologi
| Bagian | Teknologi |
|---|---|
| Frontend | JavaScript · React 18 · Vite · Three.js · PWA |
| Backend | Python · FastAPI · Pydantic |
| Database | Supabase (PostgreSQL) |
| Hosting gratis | Vercel (frontend) · Render (API) · Supabase (data) |

## Cara tercepat (Windows)
Klik dua kali **`jalankan.bat`** di folder proyek. Dua jendela hitam (backend & frontend) terbuka, lalu browser membuka **http://localhost:5173**. Masuk dengan kode demo **`8A-TEST`** (atau `8A-DEMO`).

Tanpa Supabase, backend berjalan dalam **mode demo**: data tersimpan di memori dan hilang saat jendela backend ditutup.

## Menjalankan secara manual
Prasyarat: **Node.js LTS ≥ 20 + npm**, **Python ≥ 3.12**, Git.

```bash
# Backend
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env          # isi SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JWT_SECRET, CODE_PEPPER
uvicorn app.main:app --reload   # http://localhost:8000/docs

# Frontend (terminal lain)
cd frontend
npm install
copy .env.example .env          # VITE_API_BASE_URL=http://localhost:8000
npm run dev                     # http://localhost:5173
```
Coba di HP: jalankan `npm run dev -- --host`, lalu buka alamat IP laptop dari HP pada jaringan Wi-Fi yang sama (mis. `http://192.168.1.5:5173`). Isi `VITE_API_BASE_URL` di `frontend/.env` dengan `http://<IP-laptop>:8000` dan tambahkan `http://<IP-laptop>:5173` ke `CORS_ORIGINS` di `backend/.env`.

## Test
```bash
cd backend && .venv\Scripts\python -m pytest -q   # 82 test
cd frontend && npm test                            # 73 test (mode mandiri + Tutor AI)
cd frontend && npm run build                       # build produksi + PWA
```

## Struktur
```
backend/   API FastAPI (penilaian, miskonsepsi, petunjuk, progres)
frontend/  PWA React + Three.js
supabase/  migrasi SQL & data awal
docs/      dokumen perancangan
```

## Dokumentasi
| Dokumen | Isi |
|---|---|
| [docs/prd.md](docs/prd.md) | Kebutuhan produk |
| [docs/analisis-kebutuhan.md](docs/analisis-kebutuhan.md) | Temuan wawancara → keputusan desain |
| [docs/architecture.md](docs/architecture.md) | Arsitektur sistem |
| [docs/design.md](docs/design.md) | Desain UI & prinsip cognitive load |
| [docs/visualisasi-3d.md](docs/visualisasi-3d.md) | Spesifikasi adegan Three.js |
| [docs/api.md](docs/api.md) | Spesifikasi API |
| [docs/database.md](docs/database.md) | Skema database |
| [docs/kisi-kisi-materi.md](docs/kisi-kisi-materi.md) | Kisi-kisi materi |
| [docs/contoh-materi.md](docs/contoh-materi.md) | Contoh materi layar per layar |
| [docs/literasi-matematika.md](docs/literasi-matematika.md) | Kerangka literasi matematika |
| [docs/pedoman-konten.md](docs/pedoman-konten.md) | Aturan bahasa & penulisan soal |
| [docs/privasi-keamanan.md](docs/privasi-keamanan.md) | Privasi data siswa |
| [docs/deployment.md](docs/deployment.md) | Panduan hosting gratis |
| [docs/testing-evaluasi.md](docs/testing-evaluasi.md) | Pengujian & evaluasi penelitian |
| [docs/task.md](docs/task.md) | Daftar tugas |
| [AGENTS.md](AGENTS.md) | Panduan untuk AI coding agent (Claude Code) |

## Penyusun
Hudaeva — Pendidikan Matematika, Kelas 3E.
