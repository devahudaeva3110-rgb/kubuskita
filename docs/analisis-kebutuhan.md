# Analisis Kebutuhan — Peta Cognitive Load (Tahap Analysis ADDIE)

> Sumber: Pedoman & hasil wawancara mendalam Cognitive Load, informan **S01** (siswa kelas IX yang mempelajari volume kubus di kelas VIII, SMP di Kota Serang), 7 November 2026, materi **Volume Kubus**.
> Dokumen ini adalah **jembatan** antara data wawancara dan keputusan desain. Setiap fitur di [prd.md](prd.md) wajib merujuk ke minimal satu temuan `T-xx` di bawah ini.

## 1. Catatan metodologis (wajib dibaca)

| Hal | Status | Tindak lanjut |
|---|---|---|
| Jumlah informan | 1 siswa (S01) | Tambah 1–2 informan (S02, S03) bila memungkinkan; dokumentasikan variasi, jangan generalisasi. |
| Label "(simulasi)" | ✅ Sudah dihapus di revisi laporan | — |
| Bagian F pedoman | ✅ Sudah diganti dengan kejadian soal bak mandi 50 cm (volume kubus) | Menjadi dasar T-19 |
| Kelas sasaran | ✅ Ditetapkan **Kelas VIII**: informan kelas IX yang mempelajari volume kubus di kelas VIII | Seragamkan sisa penyebutan "kelas VII" di laporan (bagian A, tabel B, tabel pemilihan materi) |
| Nama siswa | Tidak dicantumkan di dokumen yang dibuat | Di repositori, prompt AI, dan data aplikasi hanya pakai kode **S01**. |

## 2. Temuan → Interpretasi → Keputusan desain

Kode: **IL** = intrinsic, **EL** = extraneous, **GL** = germane, **K** = konteks.

| ID | Bukti (kode pertanyaan) | Kode | Interpretasi | Keputusan desain (ID fitur) |
|---|---|---|---|---|
| T-01 | K01–K02: guru langsung menulis rumus, lalu latihan mandiri; yang diingat adalah konteks *kotak kado* | K | Rumus diberikan tanpa membangun makna; konteks nyata lebih melekat | Mulai dari konteks benda nyata sebelum rumus (F-03, F-07) |
| T-02 | IL01: bingung kenapa `s × s × s` dan bukan `s × 3`; sulit membayangkan 3D dari gambar datar | IL | Miskonsepsi pangkat vs perkalian dengan 3; keterbatasan representasi 2D | Visual 3D kubus satuan bertumpuk + pembanding `s×3` vs `s³` (F-03, F-04); deteksi miskonsepsi MC-S3 (F-09) |
| T-03 | IL02, IL05: harus mengingat rusuk, satuan, dan permintaan konversi sekaligus; sering lupa langkah akhir | IL | Interaktivitas unsur tinggi melebihi kapasitas memori kerja | Pemecah soal bertahap dengan *checklist* langkah yang selalu terlihat (F-06) |
| T-04 | IL03: prasyarat = perkalian, pangkat tiga, desimal, tangga konversi satuan | IL | Kesenjangan prasyarat memperbesar beban | Diagnostik awal + *pre-training* singkat (F-01, F-02) |
| T-05 | IL04: kesulitan melonjak dari hitung langsung ke soal cerita dengan angka besar/desimal ("kerja dua kali") | IL | Beban memahami cerita + beban menghitung menumpuk | Jenjang Mudah → Sedang → Sulit; pisahkan tahap *memodelkan* dari *menghitung*; kalkulator bantu opsional di level Sulit (F-05, F-06) |
| T-06 | IL05, EL05: sulit memilah angka rusuk di cerita panjang; strateginya melingkari angka penting | IL/EL | Strategi *signaling* yang sudah dimiliki siswa | Fitur **Tandai Info**: ketuk angka di teks lalu beri label (rusuk / satuan / ditanya) (F-07) |
| T-07 | EL01: kalimat soal panjang dan berbelit sehingga bingung inti perintahnya | EL | Beban bahasa yang tidak relevan | Pedoman bahasa ringkas; kalimat tanya ditonjolkan terpisah (F-08, [pedoman-konten.md](pedoman-konten.md)) |
| T-08 | EL02: gambar di satu halaman, teks/tabel di halaman lain sehingga harus bolak-balik | EL | *Split-attention* | Gambar dan soal selalu dalam satu layar, label langsung di gambar (F-08) |
| T-09 | EL03: gambar 3D jelas + penanda rusuk = penting; hiasan kartun dan warna mencolok mengganggu | EL | Prinsip koherensi | Tanpa dekorasi; warna hanya untuk makna (rusuk = aksen) ([design.md](design.md)) |
| T-10 | EL04: penjelasan konversi m³ → liter terlalu cepat; perlu bertahap dan bisa diulang | EL | Tempo dikendalikan sistem, bukan siswa | Segmen kecil, tombol **Lanjut** manual, **Ulangi** di setiap langkah; tangga konversi interaktif (F-04, F-10) |
| T-11 | GL01: paling paham saat melihat kubus satuan ditumpuk menjadi kubus besar | GL | Representasi konkret membangun skema | Animasi 3D baris → lapisan → tumpukan (F-04) |
| T-12 | GL02: cek ulang perkalian dan menalar apakah hasil masuk akal | GL | Kebiasaan evaluasi yang perlu dibuat eksplisit | Langkah wajib **Cek masuk akal** di soal cerita (F-06) — proses *Menafsirkan* literasi |
| T-13 | GL03: terbantu oleh langkah penyelesaian setelah menjawab + poin benar/salahnya | GL | Umpan balik elaboratif per langkah | Umpan balik per langkah + pembahasan lengkap (F-09) |
| T-14 | GL04: makin paham setelah mengajari teman | GL | *Self-explanation* | Prompt **Jelaskan ke temanmu** (pilihan kalimat/isian singkat) (F-11) |
| T-15 | GL05: bisa mengerjakan cerita berbeda selama masih kubus | GL | Transfer dekat sudah ada; perlu variasi konteks | Variasi konteks: kotak kado, bak air, akuarium, dadu, kardus (F-05) |
| T-16 | DS01: gambar yang cepat dipahami, soal tidak menumpuk, rumus pas | EL | — | Satu soal per layar, rumus muncul tepat di langkah yang membutuhkannya |
| T-17 | DS02: identifikasi rusuk perlu dijelaskan pelan; perkalian bisa dicoba sendiri | IL | Bantuan diarahkan ke pemodelan, bukan aritmetika | *Worked example* fokus pada identifikasi rusuk; aritmetika diberi latihan mandiri |
| T-18 | DS03: jangan terlalu banyak soal; sedikit-sedikit tapi jelas yang ditanyakan | EL | Batas sesi | **3–5 soal per set**, sesi 10–15 menit (F-05) |
| T-19 | Bagian F (rekonstruksi kejadian + konfirmasi): pada soal bak mandi rusuk 50 cm "diisi air hingga penuh", siswa bingung memilih rumus luas permukaan atau volume; siswa melingkari "diisi air hingga penuh" dan "50 cm" | IL | Kata kunci konteks ("mengisi" vs "membungkus/melapisi") belum terhubung ke konsep | Aktivitas **Isi atau Bungkus?** (F-18): 3D menampilkan air mengisi kubus vs kertas membungkus sisi; label kata kunci di Tandai Info; deteksi MC-LP (F-09) |
| T-20 | Bagian F (catatan konteks): lebih percaya diri bila ada ilustrasi 3D **yang bisa diputar**; terburu-buru pada soal cerita bertek panjang | K | Faktor kepercayaan diri, bukan kode CL | Semua adegan 3D bisa diputar (F-04); Pemecah Soal Bertahap mencegah terburu-buru (F-06) |

## 3. Prinsip desain turunan (dipakai di semua dokumen)

| ID | Prinsip (Mayer / Sweller) | Dari temuan | Aturan konkret |
|---|---|---|---|
| P-01 | Segmenting | T-03, T-10 | Satu ide per layar; maksimal ±40 kata teks per layar |
| P-02 | Pre-training | T-04 | Istilah *rusuk*, *pangkat tiga*, *satuan kubik* dikenalkan sebelum rumus |
| P-03 | Signaling | T-06, T-09 | Rusuk = warna aksen; info penting di soal bisa ditandai |
| P-04 | Spatial contiguity | T-08 | Label menempel pada gambar; soal dan gambar satu layar |
| P-05 | Coherence | T-09 | Tidak ada maskot, kartun, musik, atau animasi hiasan |
| P-06 | Learner pacing | T-10 | Tidak ada auto-advance; semua animasi bisa dijeda/diulang |
| P-07 | Worked example → fading | T-13, T-17 | Contoh lengkap → contoh berlubang → mandiri |
| P-08 | Self-explanation | T-14 | Prompt penjelasan setelah setiap contoh |
| P-09 | Variability | T-15 | Konteks berbeda di setiap set latihan |
| P-10 | Element interactivity control | T-03, T-05 | Tahap memodelkan dan menghitung dipisah |

## 4. Rekomendasi penguatan data
1. Wawancarai 1–2 siswa lagi dengan pedoman yang sama (kode S02, S03).
2. Simpan foto lembar coretan siswa (dengan izin) untuk triangulasi T-06.
3. Validasi matriks ini dengan dosen/ahli (validasi isi) sebelum tahap Design dikunci.
