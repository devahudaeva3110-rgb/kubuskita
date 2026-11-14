# Contoh Materi — Volume Kubus (KubusKita)

Contoh isi aplikasi **layar per layar**, sesuai prinsip cognitive load di [analisis-kebutuhan.md](analisis-kebutuhan.md):
satu ide per layar, teks ≤ 40 kata, gambar dan teks satu layar, siswa sendiri yang menekan **Lanjut**.

Notasi: `[3D: …]` = adegan Three.js · `[Isian]` = kotak jawaban · **Lanjut** / **Ulangi** = tombol.

---

## M2 — Makna Volume (TP-2, TP-3)

**Layar 1**
`[3D: unit_cube_stack, s = 1 — satu kubus kecil berrusuk 1 cm]`
> Ini **kubus satuan**. Rusuknya 1 cm.
> Volumenya **1 cm³** (dibaca: satu sentimeter kubik).

**Layar 2**
`[3D: 3 kubus satuan berjajar, penghitung "1 baris = 3"]`
> Kita jajarkan kubus satuan dalam satu **baris**.
> Panjang rusuk 3 cm, jadi ada **3** kubus.

**Layar 3**
`[3D: 3 baris membentuk lapisan, penghitung "1 lapisan = 3 × 3 = 9"]`
> Tambah barisnya sampai menjadi satu **lapisan**.
> Ada 3 baris, masing-masing 3 kubus.
> 3 × 3 = **9** kubus.

**Layar 4**
`[3D: 3 lapisan bertumpuk, penghitung "3 lapisan = 3 × 3 × 3 = 27"]`
> Tumpuk lapisannya setinggi 3 cm.
> 3 lapisan × 9 kubus = **27** kubus.
> Volume kubus besar = **27 cm³**.

**Layar 5 — pembanding (T-02)**
`[3D: compare_s3 — kiri: 3 batang berisi 3 kubus (s × 3 = 9); kanan: kubus penuh (s³ = 27)]`
> Kiri: 3 × 3 = 9 kubus. Hanya **tiga batang**.
> Kanan: 3 × 3 × 3 = 27 kubus. **Ruangnya terisi penuh.**
> Volume mengisi panjang, lebar, **dan** tinggi.

**Layar 6 — Jelaskan ke Temanmu (T-14)**
> Temanmu bilang volume kubus berrusuk 3 cm adalah 3 × 3 = 9 cm³.
> Bagaimana kamu menjelaskannya? Pilih yang paling tepat:
> ○ A. Benar, karena kubus punya 3 ukuran.
> ○ B. Salah, karena 3 × 3 hanya satu lapisan. Masih ada 3 lapisan, jadi 3 × 3 × 3 = 27. ✔
> ○ C. Salah, karena seharusnya 3 + 3 + 3.

*Umpan balik B:* "Tepat. Satu lapisan = 3 × 3. Ada 3 lapisan."
*Umpan balik A/C:* "Lihat lagi tumpukannya. Berapa lapisan yang ada?" → tombol **Ulangi animasi**.

**Layar 7 — Kesimpulan**
`[3D: kubus s, ketiga rusuk (panjang, lebar, tinggi) disorot oranye]`
> Volume kubus = rusuk × rusuk × rusuk
> **V = s × s × s = s³**

---

## M3 — Rumus V = s³ (TP-4): contoh lengkap → contoh berlubang

**Contoh lengkap (worked example)**
`[3D: cube_explorer, s = 15 cm, satu rusuk berlabel]`
> Sebuah kotak kado berbentuk kubus. Panjang rusuknya 15 cm.
> ❓ **Berapa volume kotak kado itu?**

| Langkah | Isi |
|---|---|
| 1. Diketahui | s = 15 cm |
| 2. Rumus | V = s × s × s |
| 3. Hitung bertahap | 15 × 15 = 225 → 225 × 15 = 3.375 |
| 4. Jawab + satuan | V = **3.375 cm³** |

> 💬 *Kenapa satuannya cm³?* Karena kita mengalikan cm × cm × cm.

**Contoh berlubang (completion problem)**
> Sebuah dadu besar berbentuk kubus, rusuknya 8 cm. ❓ **Berapa volumenya?**

| Langkah | Isi |
|---|---|
| 1. Diketahui | s = `[Isian]` cm → *8* |
| 2. Rumus | V = s × s × s |
| 3. Hitung bertahap | 8 × 8 = `[Isian]` → *64* · 64 × 8 = `[Isian]` → *512* |
| 4. Jawab + satuan | V = 512 `[pilih: cm / cm² / cm³]` → *cm³* |

**Set latihan M3 (4 soal)**
| No | Level | Soal | Kunci | Pengecoh terdeteksi |
|---|---|---|---|---|
| 1 | Mudah | Rusuk kubus 6 cm. Volumenya? | 216 cm³ | 18 (MC-S3), 36 (MC-S2), 216 cm² (satuan) |
| 2 | Mudah | Rusuk kubus 9 cm. Volumenya? | 729 cm³ | 27, 81, 486 (MC-LP) |
| 3 | Sedang | Rusuk kubus 12 cm. Volumenya? | 1.728 cm³ | 36, 144, 864 |
| 4 | Sedang | Rusuk kubus 2,5 cm. Volumenya? | 15,625 cm³ | 7,5 (MC-S3), 156,25 (MC-DEC) |

**Petunjuk bertingkat (soal 4)**
1. *Pemantik:* "Berapa kali kamu harus mengalikan 2,5?"
2. *Langkah:* "Hitung dulu 2,5 × 2,5. Lalu kalikan hasilnya dengan 2,5."
3. *Contoh langkah:* "2,5 × 2,5 = 6,25. Sekarang 6,25 × 2,5 = …"

---

## M4 — Mencari Rusuk dari Volume (TP-5)
> Volume sebuah dadu 343 cm³. ❓ **Berapa panjang rusuknya?**
> Cari bilangan yang jika dikalikan **tiga kali** hasilnya 343.

`[Tabel bilangan kubik: 1³=1, 2³=8, 3³=27, 4³=64, 5³=125, 6³=216, 7³=343, 8³=512, 9³=729, 10³=1.000]`
> 7 × 7 × 7 = 343, jadi **s = 7 cm**. Ditulis: ∛343 = 7.

*Umpan balik MC-ROOT (jawaban 114,3):* "Kamu membagi 343 dengan 3. Kita mencari bilangan yang dikali **tiga kali**, bukan dibagi 3. Coba cek tabel."

---

## M5 — Konversi Satuan Volume (TP-6) — dijelaskan bertahap (T-10)

**Layar 1** `[Tangga satuan: km³ – hm³ – dam³ – m³ – dm³ – cm³ – mm³]`
> Setiap **turun satu anak tangga**, kalikan **1.000**.
> Setiap **naik satu anak tangga**, bagi **1.000**.

**Layar 2** `[3D: kubus 1 dm³ terbelah menjadi 10 × 10 × 10 kubus 1 cm³]`
> Kenapa 1.000? Karena 1 dm = 10 cm.
> 1 dm³ = 10 × 10 × 10 = **1.000 cm³**.

**Layar 3** `[Ikon botol 1 liter di samping kubus 1 dm³]`
> Ingat: **1 dm³ = 1 liter** dan **1 cm³ = 1 mL**.

**Layar 4 — contoh**
> 1,728 m³ = … liter
> m³ → dm³: turun 1 anak tangga → × 1.000 → 1.728 dm³
> dm³ = liter → **1.728 liter**

Tombol **Ulangi langkah ini** ada di setiap layar.

---

## M6 — Soal Cerita & Literasi (TP-7): Pemecah Soal Bertahap

**Soal (L3 — kontekstual + konversi)**
`[3D: water_tank, rusuk 1,2 m berlabel]`
> Pak Budi mempunyai bak penampungan air berbentuk kubus. Panjang rusuk bagian dalamnya 1,2 m.
> ❓ **Berapa liter air yang dapat ditampung bak itu jika penuh?**

| Langkah (StepChecklist) | Yang dilakukan siswa | Jawaban | Umpan balik bila salah |
|---|---|---|---|
| 1. Tandai info | Ketuk "1,2 m" → *rusuk*; "liter" → *ditanya* | — | "Angka mana yang menunjukkan panjang sisi bak?" |
| 2. Diketahui | s = `[Isian]` m | 1,2 | MC-RUSUK |
| 3. Ditanya | `[pilih]` volume dalam: m³ / liter / cm³ | liter | "Baca lagi kalimat tanyanya. Satuan apa yang diminta?" |
| 4. Model | `[pilih]` V = s × 3 / V = s × s × s / V = 6 × s × s | s × s × s | MC-S3 / MC-LP |
| 5. Hitung | 1,2 × 1,2 × 1,2 = `[Isian]` m³ | 1,728 | MC-DEC: "Hitung 12 × 12 × 12 = 1.728, lalu ada 3 angka di belakang koma." |
| 6. Ubah satuan | 1,728 m³ = `[Isian]` liter | 1.728 | MC-UNIT10: "m³ ke dm³ turun satu anak tangga: × 1.000." |
| 7. Cek masuk akal | Satu galon berisi 19 liter. Kira-kira bak ini setara berapa galon? ○ 9 ○ **91** ○ 900 | ±91 | "1.728 ÷ 19 hampir 90. Apakah bak setinggi 1,2 m wajar berisi ±90 galon?" |

**Pembahasan setelah selesai (T-13):** semua langkah ditampilkan berurutan; langkah yang tadinya salah diberi tanda dan alasan singkat.

**Set latihan M6 (4 soal, konteks berbeda — T-15, T-18)**
| No | Level | Soal | Kunci |
|---|---|---|---|
| 1 | Sedang (L2) | Kotak es batu berbentuk kubus berrusuk 4 cm. Berapa cm³ air untuk membuat satu es batu? | 64 cm³ |
| 2 | Sedang (L3) | Tandon air kubus berrusuk 1 m. Berapa liter isinya jika penuh? | 1.000 L |
| 3 | Sulit (L4) | Akuarium kubus berrusuk 50 cm diisi air **¾** bagian. Harga ikan hias Rp15.000. Berapa liter air di akuarium? | 125.000 cm³ × ¾ = 93.750 cm³ = **93,75 L** (harga ikan = info pengecoh) |
| 4 | Sulit (L4) | Kardus kubus berrusuk 60 cm diisi sabun berbentuk kubus berrusuk 10 cm. Berapa sabun yang muat? | (60 ÷ 10)³ = 6³ = **216** sabun |
| 5* | Sulit (L5) | Dina berkata: "Jika rusuk kubus dibuat 2 kali lebih panjang, volumenya menjadi 2 kali." Benarkah? Jelaskan. | Salah; (2s)³ = 8s³ → volume menjadi **8 kali** (`[3D: edge_scaling]`) |

\* Soal 5 adalah soal pengayaan pilihan; set tetap maksimal 5 soal (T-18).

---

## Skala usaha mental (setelah setiap set)
> **Seberapa berat usahamu untuk mengerjakan soal tadi?**
> 1 · 2 · 3 · 4 · 5 · 6 · 7 · 8 · 9
> *Sangat ringan … Sangat berat*
