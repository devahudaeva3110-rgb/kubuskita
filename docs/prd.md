# PRD — KubusKita

**Product Requirements Document** · versi 0.1 · 12 November 2026
Aplikasi web *mobile-first* (PWA, terasa seperti aplikasi Android) untuk belajar **Volume Kubus** bagi siswa **SMP Kelas VIII**, dirancang dengan pengelolaan **Cognitive Load** untuk meningkatkan **Literasi Matematika**.

---

## 1. Latar belakang
Hasil wawancara (lihat [analisis-kebutuhan.md](analisis-kebutuhan.md)) menunjukkan siswa:
- hafal `V = s × s × s` tetapi tidak paham **mengapa** dikali tiga kali (sering tertukar dengan `s × 3`);
- kesulitan melonjak pada **soal cerita** (memilah angka rusuk, satuan, dan konversi ke liter);
- terganggu oleh teks panjang, gambar yang terpisah dari soal, dan tampilan ramai;
- paling terbantu oleh **kubus satuan yang ditumpuk**, **langkah penyelesaian**, dan **umpan balik benar/salah per langkah**.

## 2. Tujuan
| ID | Tujuan | Ukuran keberhasilan |
|---|---|---|
| G-1 | Meningkatkan literasi matematika (konten *Ruang & Bentuk*) | Rata-rata *N-gain* pretest–posttest literasi ≥ 0,3 (kategori sedang) |
| G-2 | Menjaga beban kognitif yang tidak perlu tetap rendah | Rata-rata skala usaha mental (Paas, 1–9) pada soal cerita turun antara set awal dan set akhir |
| G-3 | Menghilangkan miskonsepsi `s × 3` | Frekuensi miskonsepsi MC-S3 di set akhir < 10% dari percobaan |
| G-4 | Mudah dipakai di HP Android murah | Skor SUS ≥ 68; muat awal < 5 detik di jaringan 4G |

**Bukan tujuan (versi 1):** materi bangun ruang lain, peran guru dengan dashboard lengkap, mode multipemain, gamifikasi berbasis poin/papan peringkat.

## 3. Pengguna
**Persona utama — "Siswa Kelas VIII"**
- Usia 13–14 tahun, memakai HP Android (RAM 2–4 GB, layar ±6"), kuota terbatas.
- Sudah mengenal perkalian, mungkin belum lancar desimal dan konversi satuan.
- Lebih percaya diri bila ada gambar; mudah malas bila teks padat.

**Pengguna pendukung — Peneliti/Guru** (tanpa UI di v1): membuat kode siswa dan mengekspor data lewat skrip Python.

## 4. Lingkup materi
Volume Kubus Kelas VIII (rinci di [kisi-kisi-materi.md](kisi-kisi-materi.md)):
M0 Cek Kesiapan · M1 Mengenal Kubus · M2 Makna Volume (kubus satuan) · M3 Rumus `V = s³` · M4 Mencari Rusuk dari Volume · M5 Konversi Satuan Volume · M6 Soal Cerita & Literasi.

## 5. Kebutuhan fungsional
Prioritas: **W** = wajib (MVP), **S** = sebaiknya, **N** = nanti.

| ID | Fitur | Deskripsi | Temuan | Prioritas |
|---|---|---|---|---|
| F-00 | Login Kode Siswa | Siswa memasukkan kode 7 karakter (mis. `8A-M4KP`); tanpa email/kata sandi | — | W |
| F-01 | Cek Kesiapan (diagnostik) | 6 soal singkat: perkalian, pangkat tiga, desimal, konversi. Hasil menentukan jalur | T-04 | W |
| F-02 | Pemanasan prasyarat | Kartu *pre-training* singkat untuk prasyarat yang belum dikuasai | T-04 | W |
| F-03 | Materi bersegmen | Satu ide per layar, teks ≤ 40 kata, gambar dan teks satu layar, tombol Lanjut/Ulangi | T-01, T-08, T-10 | W |
| F-04 | Lab 3D Kubus (Three.js) | Kubus interaktif (putar, sorot rusuk), animasi tumpukan kubus satuan, pembanding `s×3` vs `s³`, tangga konversi | T-02, T-10, T-11 | W |
| F-05 | Latihan berjenjang | Set 3–5 soal; level Mudah/Sedang/Sulit; konteks bervariasi | T-05, T-15, T-18 | W |
| F-06 | Pemecah Soal Cerita Bertahap | Langkah: Tandai → Diketahui → Ditanya → Model → Hitung → Satuan → Cek masuk akal; *checklist* langkah selalu tampak | T-03, T-05, T-12 | W |
| F-07 | Tandai Info | Ketuk angka/kata di soal lalu label: rusuk / satuan / ditanya | T-06 | W |
| F-08 | Tampilan soal rendah beban | Kalimat tanya terpisah dan ditebalkan; gambar di samping/atas soal | T-07, T-08, T-16 | W |
| F-09 | Umpan balik elaboratif | Benar/salah per langkah, deteksi miskonsepsi (MC-xx), pembahasan langkah demi langkah | T-02, T-13 | W |
| F-10 | Petunjuk bertingkat (fading) | 3 tingkat: pertanyaan pemantik → langkah → contoh langkah; jumlah bantuan berkurang seiring kemahiran | T-13, T-17 | W |
| F-11 | Jelaskan ke Temanmu | Setelah contoh, siswa memilih/menyusun kalimat penjelasan | T-14 | S |
| F-12 | Skala Usaha Mental | Setelah tiap set: "Seberapa berat usahamu?" 1–9 (emoji + angka) | G-2 | W |
| F-13 | Progres saya | Peta modul (selesai/terkunci/disarankan), tanpa papan peringkat | — | W |
| F-14 | Offline-first | Materi tersimpan di HP (PWA); jawaban diantre saat offline dan disinkronkan | — | S |
| F-15 | Pretest/Posttest literasi | Instrumen dari dosen (Pak Aan) dimuat sebagai set khusus, tanpa umpan balik | G-1 | S |
| F-16 | Ekspor data penelitian | Skrip Python mengekspor percobaan, skor, dan rating CL ke CSV | G-1, G-2 | W |
| F-18 | Isi atau Bungkus? | Aktivitas singkat membedakan volume (mengisi) dan luas permukaan (membungkus/melapisi) lewat 3D dan kata kunci soal | T-19 | W |
| F-19 | Tutor AI (RMT) | Chatbot tanya jawab gratis (Gemini) di beranda, materi, dan latihan; hanya membahas materi volume kubus aplikasi; tahapan RMT, petunjuk bertingkat sesuai kesulitan, tanpa jawaban akhir, ≤ 40 kata per balasan ([tutor-ai.md](tutor-ai.md)) | T-03, T-12, T-13, T-14, T-17 | W |
| F-17 | Bundel APK (Capacitor) | Membungkus PWA menjadi APK Android (selesai, lihat docs/apk-android.md) | — | W |

## 6. Kebutuhan non-fungsional
| ID | Kebutuhan |
|---|---|
| NF-1 | *Mobile-first* 360×640 dp ke atas; target sentuh ≥ 48 dp |
| NF-2 | Bundle JS awal ≤ 300 KB gzip; Three.js dimuat *lazy* hanya di layar 3D |
| NF-3 | 3D berjalan ≥ 30 fps di HP kelas bawah; fallback gambar SVG bila WebGL tidak tersedia |
| NF-4 | Seluruh teks Bahasa Indonesia baku dan ringkas (lihat [pedoman-konten.md](pedoman-konten.md)) |
| NF-5 | Data minimal: tanpa nama lengkap, tanpa email, tanpa lokasi (lihat [privasi-keamanan.md](privasi-keamanan.md)) |
| NF-6 | Biaya Rp0 selama masa uji ±2 bulan (layanan *free tier*) |
| NF-7 | Aksesibilitas: kontras ≥ 4,5:1, ukuran huruf dasar 16 px, dukungan *reduced motion* |

## 7. Alur utama
```
Buka aplikasi → Masukkan kode → Cek Kesiapan (sekali)
  → Beranda (peta modul, "Lanjutkan belajar")
    → Modul: Materi bersegmen ↔ Lab 3D
    → Contoh soal (lengkap → berlubang)
    → Set latihan 3–5 soal (umpan balik + petunjuk)
    → Skala usaha mental → Ringkasan → modul berikutnya
```

## 8. Kriteria rilis MVP
- [ ] F-00 s.d. F-10, F-12, F-13, F-16 berfungsi di Chrome Android.
- [ ] Modul M0–M6 berisi konten yang telah divalidasi dosen.
- [ ] Uji coba perorangan dengan 3 siswa tanpa *bug* yang menghalangi.
- [ ] Semua teks lolos *checklist* [pedoman-konten.md](pedoman-konten.md).

## 9. Risiko
| Risiko | Mitigasi |
|---|---|
| Server gratis "tidur" (cold start ±50 dtk) | Layar "Menyiapkan…" + materi offline; ping saat aplikasi dibuka |
| Proyek Supabase gratis dijeda setelah 7 hari tidak aktif | Uji coba terjadwal; *cron* ping mingguan |
| HP siswa tidak mendukung WebGL | Fallback SVG statis |
| Data dari 1 informan kurang representatif | Tambah informan; uji coba terbatas sebelum uji lapangan |

## 10. Dokumen terkait
[architecture.md](architecture.md) · [design.md](design.md) · [api.md](api.md) · [database.md](database.md) · [task.md](task.md) · [literasi-matematika.md](literasi-matematika.md)
