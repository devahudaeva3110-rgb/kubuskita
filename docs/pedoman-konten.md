# Pedoman Konten & Bahasa — KubusKita

Berlaku untuk **semua** teks materi, soal, petunjuk, umpan balik, dan UI. Sumber: temuan T-07, T-08, T-16, T-18.

## 1. Aturan bahasa (Bahasa Indonesia)
| # | Aturan | ✔ Contoh | ✘ Hindari |
|---|---|---|---|
| B1 | Kalimat ≤ 15 kata, kalimat aktif | "Hitung volume kotak itu." | "Volume dari kotak tersebut hendaknya dihitung terlebih dahulu oleh kamu." |
| B2 | Satu perintah per kalimat | "Tulis rusuknya. Lalu hitung volumenya." | "Tuliskan rusuknya dan hitunglah volumenya serta ubahlah ke liter." |
| B3 | Sapaan "kamu" | "Coba kamu lihat rusuknya." | "Siswa diminta…" |
| B4 | Istilah konsisten | selalu **rusuk** | bergantian "sisi", "panjang", "ukuran" untuk rusuk |
| B5 | Kalimat tanya dipisah & ditebalkan | ❓ **Berapa liter air di bak?** | Pertanyaan disisipkan di tengah paragraf |
| B6 | Umpan balik salah tidak menyalahkan | "Belum tepat. Coba lihat lapisannya lagi." | "Salah!", "Kamu keliru" |
| B7 | Umpan balik menjelaskan **mengapa** | "15 × 3 hanya tiga batang. Volume butuh 15 × 15 × 15." | "Jawaban salah. Jawaban benar 3.375." |
| B8 | Teks per layar ≤ 40 kata | — | Paragraf panjang |

## 2. Aturan soal cerita
- Cerita ≤ 3 kalimat sebelum kalimat tanya (kecuali level L4 yang sengaja berisi pengecoh, maksimal 1 info pengecoh).
- Angka yang bisa ditandai harus muncul dalam bentuk `angka + satuan` (mis. "1,2 m").
- Konteks dekat dengan kehidupan siswa: kotak kado, dadu, bak mandi, tandon, akuarium, es batu, kardus.
- Nama tokoh netral dan beragam; hindari stereotip.
- Gambar/3D soal selalu di layar yang sama dengan teksnya.

## 3. Penulisan matematika
| Hal | Aturan |
|---|---|
| Desimal | koma: `1,2` |
| Ribuan | titik: `3.375`, `1.728` (bilangan < 10.000 tetap pakai titik agar konsisten) |
| Kali | tanda `×` (bukan `x` atau `*`) |
| Pangkat | superskrip: `cm³`, `s³` |
| Satuan | selalu ditulis pada jawaban akhir |
| Pecahan | `¾` atau `3/4`; di input siswa boleh `0,75` |

## 4. Aturan visual konten
- Tidak ada gambar dekoratif (kartun, maskot, stiker).
- Rusuk selalu oranye (`--edge`) di gambar 2D maupun 3D.
- Satu gambar per layar.

## 5. Checklist sebelum konten dimasukkan
- [ ] Setiap layar ≤ 40 kata dan satu ide.
- [ ] Kalimat tanya ditandai ❓ dan ditebalkan.
- [ ] Ada tautan ke TP (kisi-kisi) dan temuan (`T-xx`).
- [ ] Setiap soal punya: kunci, minimal 2 pengecoh miskonsepsi, 3 tingkat petunjuk, pembahasan langkah.
- [ ] Angka dicek ulang (hitungan, koma, satuan).
- [ ] Dibaca keras-keras oleh 1 siswa non-informan dan dipahami.

## 6. Format data konten (JSON)
```json
{
  "template_id": "M6-T03",
  "module": "M6", "tp": "TP-7", "level": "sulit", "literacy_level": "L4",
  "context": "akuarium", "literacy_process": ["merumuskan", "menerapkan"],
  "params": { "s": [40, 50, 60], "fraction": ["1/2", "3/4"] },
  "stem": "Akuarium berbentuk kubus berrusuk {s} cm diisi air {fraction} bagian.",
  "question": "Berapa liter air di akuarium?",
  "steps": ["mark", "known", "asked", "model", "compute", "convert", "sense"],
  "answer_expr": "s**3 * fraction / 1000",
  "unit": "L",
  "misconceptions": ["MC-S3", "MC-INC", "MC-UNIT10"],
  "hints": ["Berapa bagian akuarium yang berisi air?", "Hitung volume penuh, lalu kalikan dengan {fraction}.", "{s} × {s} × {s} = …, lalu × {fraction}."],
  "scene": "water_tank",
  "source_findings": ["T-06", "T-12"]
}
```
