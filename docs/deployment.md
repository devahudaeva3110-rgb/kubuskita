# Deployment — KubusKita (gratis ±2 bulan)

| Komponen | Layanan | Batas gratis yang perlu diingat |
|---|---|---|
| Database | Supabase Free | 500 MB DB; proyek **dijeda setelah 7 hari tanpa aktivitas** |
| API Python | Render Free Web Service | **Tidur setelah 15 menit idle**, bangun ±30–60 detik; jam instance bulanan terbatas |
| Frontend | Vercel Hobby (atau Netlify Free) | Cukup untuk PWA statis |

> Batas layanan gratis bisa berubah. Periksa halaman harga masing-masing sebelum uji lapangan.

## 1. Prasyarat di laptop
- Node.js LTS (≥ 20) + npm → https://nodejs.org (cek: `node -v`, `npm -v`)
- Python 3.12+ (cek: `python --version`)
- Git → https://git-scm.com
- Akun: GitHub, Supabase, Render, Vercel (bisa login dengan GitHub)

## 2. Supabase
1. Buat proyek baru → region **Southeast Asia (Singapore)**.
2. SQL Editor → jalankan `supabase/migrations/001_init.sql`.
3. Settings → API: salin `Project URL` dan `service_role key` (**rahasia**, hanya untuk backend).
4. Isi konten soal tidak perlu diimpor: soal dibuat dari templat di `backend/app/services/item_generator.py`.
5. Buat kode siswa: `python backend/scripts/generate_codes.py --class 8A --count 32 --out kode_8A.csv` → cetak, **jangan di-commit**.

## 3. Backend di Render
1. New → Web Service → hubungkan repo GitHub → root directory `backend`.
2. Build: `pip install -r requirements.txt`
3. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Environment: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `CODE_PEPPER`, `CORS_ORIGINS`, `ADMIN_KEY`, `ENV=production`, `PYTHON_VERSION=3.12.8`.
   - `CODE_PEPPER` **wajib sama persis** dengan nilai di `backend/.env` saat menjalankan `generate_codes.py`; kalau berbeda, semua kode siswa ditolak ("Kode tidak dikenal").
   - `SUPABASE_SERVICE_ROLE_KEY` boleh kunci lama `service_role` (eyJ…) atau kunci baru `sb_secret_…`.
   - `CORS_ORIGINS` diisi alamat Vercel setelah frontend online (langkah 5).
5. Health check path: `/health`.

## 4. Frontend di Vercel
1. Import repo → root directory `frontend` → framework **Vite**.
2. Env: `VITE_API_BASE_URL=https://<nama>.onrender.com`.
3. Deploy → buka di Chrome Android → menu ⋮ → **Tambahkan ke layar utama**.
4. `frontend/vercel.json` sudah mengatur agar halaman seperti `/beranda` tidak 404 saat di-refresh.
5. Kembali ke Render → ubah `CORS_ORIGINS` menjadi `https://<nama>.vercel.app,http://localhost:5173` → Save.

## 4b. Frontend saja (tanpa backend)
Bila backend belum bisa di-deploy, biarkan `VITE_API_BASE_URL` **kosong** di Vercel. Aplikasi berjalan dalam **mode mandiri**: semua materi, 3D, latihan, dan tes berjalan di browser; login memakai kode format `8A-XXXX` (mis. `8A-TEST`). Progres tersimpan di HP masing-masing dan **tidak** terkumpul untuk penelitian. Lihat [architecture.md §9](architecture.md).

## 5. Mengatasi tidur/jeda layanan gratis
- Frontend memanggil `GET /health` saat dibuka dan menampilkan "Menyiapkan aplikasi…" selama server bangun.
- Materi dan bank soal latihan lokal tersedia offline sehingga siswa tetap bisa belajar.
- Sebelum sesi kelas: buka `/health` 2 menit sebelumnya.
- Supabase: jadwalkan ping mingguan (mis. GitHub Actions cron memanggil `/health` yang juga melakukan query ringan).

## 6. Opsional — APK Android
```bash
cd frontend && npm run build
npm i -D @capacitor/cli && npm i @capacitor/core @capacitor/android
npx cap init KubusKita id.kubuskita.app --web-dir=dist
npx cap add android && npx cap open android   # build APK di Android Studio
```
