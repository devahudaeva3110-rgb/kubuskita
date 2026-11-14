# Kisi-Kisi Materi — Volume Kubus (SMP Kelas VIII)

> Disusun untuk ditinjau **Pak Aan** sebagai dasar penyusunan kisi-kisi soal (pretest/posttest literasi matematika).
> Aplikasi: **KubusKita** · Penyusun: Hudaeva (2225250164, Kelas 3E) · Versi 0.1 · 12 November 2026

## A. Identitas
| Komponen | Keterangan |
|---|---|
| Jenjang / Kelas / Fase | SMP / VIII / Fase D |
| Elemen | Pengukuran (didukung Geometri) |
| Materi pokok | Volume Kubus |
| Kemampuan sasaran | Literasi Matematika (konten Ruang & Bentuk; proses Merumuskan–Menerapkan–Menafsirkan) |
| Dasar desain | Analisis kebutuhan cognitive load (wawancara informan S01) — lihat [analisis-kebutuhan.md](analisis-kebutuhan.md) |
| Alokasi di aplikasi | 7 modul × ±10–15 menit (± 4–5 sesi belajar) |

**Capaian Pembelajaran (ringkasan, Fase D elemen Pengukuran):** peserta didik dapat menjelaskan cara menentukan luas permukaan dan volume bangun ruang serta menyelesaikan masalah yang terkait. *(Mohon dicek kembali dengan naskah CP resmi yang berlaku di sekolah.)*

## B. Tujuan Pembelajaran (TP)
| Kode | Tujuan Pembelajaran |
|---|---|
| TP-1 | Mengidentifikasi unsur kubus (sisi, rusuk, titik sudut) dan menunjukkan rusuk pada gambar maupun benda nyata. |
| TP-2 | Menjelaskan makna volume sebagai banyaknya kubus satuan yang mengisi suatu ruang. |
| TP-3 | Menemukan rumus `V = s × s × s = s³` dari susunan kubus satuan dan membedakannya dari `s × 3`. |
| TP-4 | Menghitung volume kubus dengan panjang rusuk bilangan bulat dan desimal. |
| TP-5 | Menentukan panjang rusuk kubus jika volumenya diketahui. |
| TP-6 | Mengubah satuan volume (mm³, cm³, dm³, m³) dan satuan liter (L, mL). |
| TP-7 | Memodelkan, menyelesaikan, dan menilai kewajaran hasil masalah kontekstual tentang volume kubus. |

## C. Pengetahuan prasyarat (Modul M0 — Cek Kesiapan)
| Prasyarat | Indikator | Contoh butir diagnostik | Bila belum dikuasai |
|---|---|---|---|
| Perkalian bilangan cacah | Menghitung perkalian dua–tiga faktor | `12 × 12 × 12 = …` | Kartu pemanasan perkalian bertahap |
| Bilangan berpangkat tiga | Memahami `a³ = a × a × a` | `4³ = …` | Kartu pangkat tiga + 3D kecil |
| Perkalian desimal | Menempatkan koma dengan tepat | `1,2 × 1,2 = …` | Kartu desimal (hitung tanpa koma, lalu geser koma) |
| Konversi satuan panjang | m ↔ cm | `1,5 m = … cm` | Kartu tangga satuan panjang |

## D. Kisi-kisi materi
Keterangan level kognitif: C1 mengingat · C2 memahami · C3 menerapkan · C4 menganalisis · C5 mengevaluasi.
Proses literasi: **Ru** = merumuskan · **Te** = menerapkan · **Ta** = menafsirkan & mengevaluasi.

| No | TP | Indikator | Materi pokok | Level | Proses | Konteks | Representasi / fitur aplikasi | Temuan |
|---|---|---|---|---|---|---|---|---|
| 1 | TP-1 | Menunjukkan rusuk kubus pada gambar 3D dan benda nyata | Unsur kubus: 6 sisi, 12 rusuk, 8 titik sudut | C1–C2 | Ru | Pribadi (dadu, kotak kado) | `cube_explorer` sorot rusuk | T-02, T-09 |
| 2 | TP-1 | Menjelaskan bahwa semua rusuk kubus sama panjang | Sifat kubus | C2 | Ru | — | `cube_explorer` + label `s` | T-17 |
| 3 | TP-2 | Menentukan volume sebagai banyak kubus satuan pada susunan | Makna volume, satuan kubik | C2 | Ru | Ilmiah (balok mainan) | `unit_cube_stack` | T-11 |
| 4 | TP-3 | Menyusun banyak kubus satuan: baris (s) → lapisan (s × s) → tumpukan (s × s × s) | Penurunan rumus | C2–C3 | Ru, Te | — | `unit_cube_stack` bertahap | T-02, T-11 |
| 5 | TP-3 | Membedakan `s³` dan `s × 3` serta menjelaskan alasannya | Miskonsepsi pangkat | C4 | Ta | — | `compare_s3`, Jelaskan ke Temanmu | T-02, T-14 |
| 6 | TP-4 | Menghitung volume kubus dengan rusuk bilangan bulat kecil (≤ 10) | `V = s³` | C3 | Te | — | Latihan Mudah | T-05 |
| 7 | TP-4 | Menghitung volume kubus dengan rusuk bilangan dua digit atau desimal | `V = s³` desimal | C3 | Te | — | Latihan Sedang | T-04, T-05 |
| 8 | TP-5 | Menentukan panjang rusuk dari volume bilangan kubik | Akar pangkat tiga (`∛V`) | C3 | Te | Pribadi (dadu) | Tabel bilangan kubik 1–10 | T-04 |
| 9 | TP-6 | Mengubah satuan volume dengan tangga satuan (×/÷ 1.000 per anak tangga) | mm³, cm³, dm³, m³ | C3 | Te | — | `conversion_ladder` bertahap, bisa diulang | T-10 |
| 10 | TP-6 | Mengubah volume ke liter/mL (1 dm³ = 1 L; 1 cm³ = 1 mL) | Satuan liter | C3 | Te | Pribadi (botol, galon) | `conversion_ladder` | T-03, T-10 |
| 11 | TP-7 | Memilah informasi penting (rusuk, satuan, yang ditanya) dari soal cerita | Membaca soal cerita | C4 | Ru | Pribadi, sosial | Tandai Info | T-06, T-07 |
| 11a | TP-7 | Membedakan masalah volume (mengisi) dan luas permukaan (membungkus/melapisi) dari kata kunci soal | Volume vs luas permukaan | C4 | Ru | Pribadi (bak mandi, kado) | Isi atau Bungkus? | T-19 |
| 12 | TP-7 | Menyelesaikan masalah volume kubus dalam satuan yang diminta (mis. liter) | Soal cerita + konversi | C3–C4 | Ru, Te | Sosial (bak air, tandon) | Pemecah Soal Bertahap, `water_tank` | T-03, T-05 |
| 13 | TP-7 | Menyelesaikan masalah wadah kubus yang terisi sebagian | Volume × pecahan | C4 | Ru, Te | Ilmiah (akuarium) | `water_tank` slider tinggi air | T-06 |
| 14 | TP-7 | Menentukan banyak kubus kecil yang muat dalam kubus besar | `(S ÷ s)³` | C4 | Ru, Te | Pekerjaan (pengemasan kardus) | `unit_cube_stack` | T-15 |
| 15 | TP-7 | Menilai klaim tentang perubahan volume bila rusuk diubah (×2 → ×8) | Perbandingan volume | C5 | Ta | Sosial | `edge_scaling` | T-12, T-15 |
| 16 | TP-7 | Memeriksa kewajaran hasil (besar volume vs ukuran benda nyata) | Estimasi | C5 | Ta | Semua | Langkah "Cek masuk akal" | T-12 |

## E. Urutan modul dan jenjang
| Modul | Isi | TP | Jenjang latihan |
|---|---|---|---|
| M0 | Cek Kesiapan + pemanasan | Prasyarat | — |
| M1 | Mengenal Kubus | TP-1 | Mudah |
| M2 | Makna Volume (kubus satuan) | TP-2, TP-3 | Mudah |
| M3 | Rumus `V = s³` | TP-3, TP-4 | Mudah → Sedang |
| M4 | Mencari Rusuk dari Volume | TP-5 | Sedang |
| M5 | Konversi Satuan Volume | TP-6 | Sedang |
| M6 | Soal Cerita & Literasi | TP-7 | Sedang → Sulit |

Setiap modul: materi bersegmen → contoh lengkap → contoh berlubang → set latihan 3–5 soal → skala usaha mental.

## F. Miskonsepsi yang diantisipasi (untuk pengecoh soal)
| Kode | Miskonsepsi | Contoh jawaban salah (s = 5 cm) |
|---|---|---|
| MC-S3 | `V = s × 3` | 15 cm³ |
| MC-S2 | `V = s × s` | 25 cm³ |
| MC-LP | Tertukar dengan luas permukaan `6s²` | 150 cm³ |
| MC-UNIT10 | Konversi volume dengan faktor 10/100 | 1,728 m³ = 17,28 L |
| MC-INC | Tidak menyelesaikan langkah akhir (satuan diminta) | menjawab 1,728 saat ditanya liter |
| MC-RUSUK | Mengambil angka yang bukan rusuk dari cerita | memakai tinggi air sebagai rusuk |

## G. Permohonan kepada Pak Aan
1. Telaah kesesuaian TP dan indikator dengan CP Fase D.
2. Mohon kisi-kisi soal pretest/posttest **literasi matematika** (disarankan 10–15 butir; sebaran L1–L5 dan ketiga proses literasi; minimal 40% butir berkonteks cerita).
3. Masukan untuk butir pengecoh berdasarkan miskonsepsi pada bagian F.

Contoh isi materi tersedia di [contoh-materi.md](contoh-materi.md).
