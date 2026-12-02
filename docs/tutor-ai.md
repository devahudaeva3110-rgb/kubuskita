# Tutor AI — KubusKita (F-19)

Chatbot di layar latihan yang **membimbing proses berpikir** siswa dengan model *Rigorous Mathematical Thinking* (RMT; Kinard & Kozulin, 2008). Tutor tidak pernah memberi jawaban akhir.

Temuan yang dirujuk: **T-03** (langkah bertahap), **T-12** (cek masuk akal), **T-13** (umpan balik per langkah), **T-14** (menjelaskan alasan), **T-17** (bantuan diarahkan ke pemodelan, *fading*).

## Cara kerja
1. Di layar latihan, tombol **Butuh bantuan?** membuka **Tanya Tutor**. Tombol ini mengikuti aturan *fading*: pada tingkat mahir, tombol baru muncul setelah ada jawaban keliru.
2. Tutor membuka dengan pertanyaan, bukan penjelasan (MLE: intensionalitas–resiprositas).
3. Siswa mengetik atau mengetuk balasan cepat ("Aku bingung mulai dari mana", "Kenapa caranya begitu?", dst.).
4. Setiap giliran, aplikasi mengirim **konteks**: teks soal, langkah aktif, langkah yang sudah selesai, jumlah percobaan keliru, umpan balik/miskonsepsi terakhir, tingkat petunjuk, dan petunjuk resmi aplikasi. Kunci jawaban **tidak** dikirim.
5. Balasan AI melewati **pengaman** ([guard.js](../frontend/src/tutor/guard.js)):
   - bila menyebut nilai jawaban langkah yang belum dikerjakan (mode mandiri), balasan diganti dengan pertanyaan penuntun;
   - dipangkas ≤ 40 kata, pertanyaan terakhir dipertahankan;
   - markdown dibuang.
6. Tanpa internet atau tanpa kunci API, tombol kembali membuka **petunjuk tertulis**, sehingga aplikasi tetap berjalan offline.

Membuka tutor ikut dihitung sebagai memakai petunjuk, jadi ringkasan "tanpa bantuan" tetap jujur.

## Pemetaan RMT → perilaku tutor
| Unsur RMT | Wujud di tutor |
|---|---|
| Fase I — pengembangan kognitif | Labeling–visualizing (menamai rusuk, membayangkan kubus di gambar), pencarian sistematis (diketahui/ditanya/satuan), mendefinisikan masalah |
| Fase II — konten sebagai proses | Menghubungkan bahasa sehari-hari ke konsep (volume = banyak kubus satuan; baris → lapisan → tumpukan); alat psikologis matematis: rumus `V = s × s × s`, tabel, tangga satuan, bahasa matematika |
| Fase III — praktik konstruksi konseptual | Siswa menghitung sendiri, memberi bukti logis, menafsirkan hasil (masuk akal? satuan benar?) |
| MLE: intensionalitas–resiprositas | Selalu bertanya dulu apa yang sudah dipikirkan siswa |
| MLE: makna | Alasan singkat mengapa langkah itu penting |
| MLE: transendensi | Mengaitkan ke konteks lain (bak mandi, kardus, akuarium) |
| MLE: perasaan mampu | Pujian pada proses yang spesifik |
| Fungsi kognitif | Membandingkan (`s × 3` vs `s³`), analisis–integrasi, bukti logis, berpikir inferensial–hipotetis |

## Pengelolaan beban kognitif
| Beban | Aturan di tutor |
|---|---|
| *Intrinsic* | Satu langkah aktif per percakapan; prasyarat dilatih dengan contoh kecil |
| *Extraneous* | ≤ 40 kata, satu pertanyaan, tanpa emoji/markdown; hanya balasan terakhir yang tampil (riwayat bisa dibuka); merujuk gambar yang sudah ada di layar; balasan cepat mengurangi beban mengetik |
| *Germane* | Meminta alasan, membandingkan, mengaitkan konteks lain |

**Petunjuk bertingkat:** 1 = pertanyaan pemantik, 2 = menunjuk langkah atau alat, 3 = contoh langkah dengan angka lain. Tingkat naik dengan `hintLevelFor(percobaan keliru, giliran siswa)`.

## Layanan AI & kunci API
- Bawaan: **Google Gemini** (`gemini-3.5-flash-lite`, tier gratis dari Google AI Studio; model lama `gemini-2.5-flash` sudah tidak tersedia untuk kunci baru). Alternatif: **Groq** (`VITE_AI_PROVIDER=groq`).
- Kunci diisi di `frontend/.env.android.local` (APK) atau `frontend/.env.local` (browser). File ini **tidak di-commit**; contohnya ada di `frontend/.env.android.example`.
- Kunci ikut tertanam di APK dan secara teknis bisa diambil orang yang membongkar APK. Pakai kunci khusus aplikasi ini, jangan dibagikan ke tempat lain, dan buat kunci baru bila disalahgunakan.

## Privasi
Yang dikirim ke layanan AI hanya teks soal dan isi percakapan, tanpa nama, kode siswa, atau identitas lain. Pada tier gratis, Google dapat memakai data yang dikirim untuk meningkatkan layanannya, jadi siswa diminta tidak menulis data pribadi di kolom chat. Lihat [privasi-keamanan.md](privasi-keamanan.md).

## Berkas
- [prompt.js](../frontend/src/tutor/prompt.js): prompt sistem RMT, konteks, tingkat petunjuk
- [guard.js](../frontend/src/tutor/guard.js): pengaman balasan
- [provider.js](../frontend/src/tutor/provider.js): pemanggil Gemini/Groq
- [TutorChat.jsx](../frontend/src/components/TutorChat.jsx): tampilan chat
- [tutor.test.js](../frontend/src/tutor/tutor.test.js): tes
