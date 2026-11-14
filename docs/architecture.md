# Architecture — KubusKita

## 1. Ringkasan
| Lapisan | Teknologi | Bahasa | Hosting (gratis) |
|---|---|---|---|
| Frontend (PWA) | React 18 + Vite 5 + React Router + **Three.js** + vite-plugin-pwa | JavaScript | Vercel (atau Netlify) |
| Backend API | **FastAPI** + Pydantic v2 + Uvicorn + httpx (REST Supabase) + PyJWT | Python 3.12+ | Render Free Web Service |
| Database & Storage | **Supabase** (PostgreSQL + Storage) | SQL | Supabase Free |
| Skrip peneliti | Python CLI (buat kode siswa, impor soal, ekspor CSV) | Python | Lokal |

> Supabase dipakai sebagai *hosting data* (database + file). Supabase tidak bisa menjalankan Python, jadi API Python dijalankan di Render. Frontend statis dihosting di Vercel.

## 2. Diagram
```
 HP Android (Chrome / PWA terpasang)
 ┌──────────────────────────────────────────┐
 │ React UI ── Three.js (lazy) ── SW cache  │
 │      │ IndexedDB: antrean jawaban offline │
 └──────┼───────────────────────────────────┘
        │ HTTPS + Bearer JWT
        ▼
 ┌─────────────────────────────┐        ┌──────────────────────────┐
 │ FastAPI (Render)            │ service│ Supabase                 │
 │  auth · konten · penilaian  ├───────►│  Postgres (RLS: tolak    │
 │  miskonsepsi · petunjuk     │  role  │  semua akses anon)       │
 │  progres · rating CL        │  key   │  Storage: gambar fallback│
 └─────────────────────────────┘        └──────────────────────────┘
        ▲
        │ skrip Python lokal (service key)
   Peneliti: buat kode, impor soal, ekspor CSV
```

**Prinsip:** frontend **tidak pernah** memegang kunci Supabase. Semua akses data lewat FastAPI, sehingga logika penilaian dan kunci jawaban tidak terbaca di browser.

## 3. Struktur repositori (rencana)
```
kubuskita/
├─ README.md · AGENTS.md
├─ docs/                     # seluruh dokumen perancangan
├─ frontend/
│  ├─ index.html · vite.config.js · package.json
│  ├─ public/                # ikon PWA, manifest, SVG fallback
│  └─ src/
│     ├─ main.jsx · App.jsx · routes.jsx
│     ├─ api/                # klien fetch + antrean offline
│     ├─ state/              # AuthContext, ProgressContext
│     ├─ screens/            # Login, Diagnostik, Beranda, Modul, Latihan, Ringkasan
│     ├─ components/         # Button, StepChecklist, HintSheet, MarkableText, EffortScale
│     ├─ three/              # scene/: CubeExplorer, UnitCubeStack, CompareS3, WaterTank, ConversionLadder
│     ├─ content/            # materi segmen (JSON) agar bisa offline
│     └─ styles/             # tokens.css, base.css
├─ backend/
│  ├─ pyproject.toml · requirements.txt
│  ├─ app/
│  │  ├─ main.py             # FastAPI app, CORS, router
│  │  ├─ config.py           # baca env
│  │  ├─ deps.py             # get_db, get_current_student
│  │  ├─ routers/            # auth, modules, items, attempts, progress, ratings, diagnostic
│  │  ├─ services/           # scoring.py, misconceptions.py, hints.py, item_generator.py, pathing.py
│  │  ├─ schemas/            # model Pydantic
│  │  └─ repo/               # akses Supabase
│  ├─ scripts/               # generate_codes.py, import_items.py, export_csv.py
│  └─ tests/                 # pytest
└─ supabase/
   ├─ migrations/            # 001_init.sql …
   └─ seed/                  # modules.json, items.json
```

## 4. Pembagian tanggung jawab
| Fungsi | Di mana | Alasan |
|---|---|---|
| Render materi, navigasi, 3D | Frontend | Responsif, bisa offline |
| Validasi format input (angka, koma) | Frontend + Backend | UX cepat, tetap aman |
| Penilaian jawaban & deteksi miskonsepsi | **Backend (Python)** | Kunci jawaban tidak bocor; logika teruji pytest |
| Pembangkitan variasi soal (parameter rusuk) | Backend | Soal tidak bisa dihafal dari kode sumber |
| Penentuan jalur belajar (diagnostik, fading) | Backend | Konsisten untuk analisis penelitian |
| Penyimpanan | Supabase | Gratis, Postgres standar |

## 5. Alur data penting

**Login kode siswa**
1. Siswa mengetik `8A-M4KP` → `POST /auth/login`.
2. Backend menormalkan kode (huruf besar, tanpa spasi) → `sha256(pepper + kode)` → cari di `students.code_hash`.
3. Jika cocok → JWT (HS256, berlaku 30 hari) berisi `sub=student_id`, `cls=class_id`.
4. Frontend menyimpan token di `localStorage` (try/catch). Batas 5 percobaan/menit per IP.

**Menjawab soal**
1. `GET /items/next?module=M3&level=mudah` → backend memilih templat dan mengisi parameter (mis. `s = 7`), menyimpan `item_instance` berisi parameter **di server**, lalu mengembalikan teks soal dan `instance_id`.
2. Siswa menjawab per langkah → `POST /attempts` `{instance_id, step, answer}`.
3. `scoring.py` menormalkan angka (koma desimal), membandingkan dengan toleransi, lalu `misconceptions.py` mencocokkan pola salah (mis. jawaban = 3s → MC-S3).
4. Respons: `{correct, misconception, feedback, next_step}`. Percobaan dicatat untuk analisis.

**Offline**
- Service worker meng-*cache* shell aplikasi + `content/*.json` + aset 3D.
- Bila offline, latihan memakai **bank soal lokal kecil** (soal latihan tanpa nilai penelitian) dan jawaban diantre di IndexedDB; saat online diunggah via `POST /attempts/batch`.

## 6. Three.js
- Dimuat via `import()` dinamis hanya di layar yang membutuhkan (code splitting).
- Satu `WebGLRenderer` dipakai ulang; `setPixelRatio(Math.min(devicePixelRatio, 2))`.
- Kubus satuan memakai `InstancedMesh` (maks. 10³ = 1000 instance).
- Render on demand (hanya saat ada interaksi/animasi), berhenti saat tab tersembunyi.
- Detail per adegan: [visualisasi-3d.md](visualisasi-3d.md).

## 7. Konfigurasi lingkungan
| Variabel | Lokasi | Contoh |
|---|---|---|
| `VITE_API_BASE_URL` | frontend `.env` | `https://kubuskita-api.onrender.com` |
| `SUPABASE_URL` | backend env | `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | backend env (rahasia) | — |
| `JWT_SECRET` | backend env (rahasia) | string acak 32+ byte |
| `CODE_PEPPER` | backend env (rahasia) | string acak |
| `CORS_ORIGINS` | backend env | `https://kubuskita.vercel.app,http://localhost:5173` |

## 8. Keputusan arsitektur (ADR singkat)
| # | Keputusan | Alternatif yang ditolak | Alasan |
|---|---|---|---|
| ADR-1 | PWA, bukan aplikasi native | Kotlin/Flutter | Syarat bahasa JS + Python; satu kode untuk semua HP; APK nanti via Capacitor |
| ADR-2 | FastAPI sebagai satu-satunya pintu data | Frontend langsung ke Supabase | Kunci jawaban dan logika miskonsepsi aman di server; memenuhi syarat Python |
| ADR-3 | Three.js murni (tanpa react-three-fiber) | R3F | Lebih sedikit dependensi, kontrol performa penuh |
| ADR-4 | Render Free untuk API | Railway (kredit trial), Koyeb | Gratis tanpa kartu kredit, cukup untuk 2 bulan uji |
| ADR-5 | Kode siswa di-*hash* | Simpan teks polos | Kebocoran database tidak membocorkan kredensial |

## 9. Mode mandiri (tanpa backend)
Bila `VITE_API_BASE_URL` kosong, atau backend tidak bisa dihubungi saat login (galat jaringan/5xx), frontend beralih ke **mode mandiri**:

- `frontend/src/local/server.js` meniru semua endpoint di [api.md](api.md); generator soal, penilaian, miskonsepsi, fading, dan tes adalah salinan JS dari `backend/app/services/`.
- Data disimpan di `localStorage` (`kk_local_db_v1`) **per perangkat**. Login menerima kode berformat `8A-XXXX` (2 karakter kelas + 4–6 huruf/angka).
- Konsekuensi: kunci jawaban ada di browser dan **data penelitian tidak terkumpul ke server**. Mode ini untuk demo/uji coba; pengambilan data penelitian tetap memakai backend.
- Kode yang ditolak backend (401) tidak memicu mode mandiri; hanya gangguan jaringan/server.
