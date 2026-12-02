# Privasi & Keamanan — KubusKita

Pengguna adalah **anak di bawah umur**. Prinsipnya: kumpulkan data seminimal mungkin dan lindungi yang terkumpul. Mengacu pada etika di pedoman wawancara (bagian C) dan UU No. 27/2022 tentang Pelindungan Data Pribadi.

## 1. Data yang dikumpulkan
| Data | Dikumpulkan? | Alasan |
|---|---|---|
| Nama lengkap, email, nomor HP, foto, lokasi | ✘ Tidak | Tidak diperlukan |
| Kode siswa | Hanya **hash** | Kredensial login |
| Alias ("Siswa 07"), kelas | ✔ | Pengelompokan |
| Jawaban, waktu, petunjuk, rating usaha | ✔ | Data penelitian |
| Alamat IP | Hanya di memori untuk *rate limit*, tidak disimpan | Keamanan |

Daftar pasangan **kode ↔ nama siswa** hanya dipegang peneliti/guru di kertas atau berkas lokal terenkripsi, **tidak pernah** diunggah ke repositori, Supabase, atau prompt AI.

## 2. Persetujuan
- Izin sekolah, persetujuan orang tua/wali, dan persetujuan siswa sebelum kode dibagikan.
- Layar pertama aplikasi: penjelasan singkat (≤ 40 kata) bahwa jawaban dipakai untuk penelitian dan siswa boleh berhenti kapan saja.
- Permintaan hapus data → peneliti menjalankan `scripts/delete_student.py <alias>`.

## 3. Kontrol keamanan
| Ancaman | Kontrol |
|---|---|
| Tebak kode | Kode 4 karakter acak dari 32 simbol (≈ 1 juta kombinasi per kelas) + rate limit 5/menit/IP |
| Kebocoran database | Kode tersimpan sebagai hash ber-*pepper*; tidak ada PII |
| Kunci Supabase bocor dari frontend | Frontend tidak memegang kunci; RLS menolak akses `anon` |
| Kunci jawaban terbaca di browser | Parameter & kunci hanya di server (`item_instances`) |
| Rahasia ter-*commit* | `.env` di `.gitignore`; `.env.example` tanpa nilai |
| CORS | Hanya origin frontend resmi |
| Token dicuri | JWT 30 hari, bisa dicabut dengan mengganti `JWT_SECRET` |
| Input berbahaya | Validasi Pydantic; teks bebas maks. 280 karakter; tidak ada HTML dari pengguna yang dirender |

## 4. Retensi
Data dihapus atau dianonimkan penuh **paling lambat 6 bulan** setelah penelitian selesai; proyek Supabase dihapus.

## 5. Aturan untuk AI coding agent
- Jangan pernah menulis nama siswa asli di kode, komentar, data seed, atau commit.
- Data contoh memakai alias "Siswa 01" dst. dan kode demo `8A-TEST`.


## Tutor AI (F-19)
- Yang dikirim ke layanan AI (Google Gemini/Groq) hanya teks soal dan isi percakapan; tanpa nama, kode siswa, atau identitas lain.
- Pada tier gratis, penyedia dapat memakai data untuk meningkatkan layanannya. Siswa diingatkan tidak menulis data pribadi di chat.
- Kunci API tidak di-commit (`.env.*` di-gitignore) tetapi tertanam di APK; pakai kunci khusus dan ganti bila disalahgunakan.
