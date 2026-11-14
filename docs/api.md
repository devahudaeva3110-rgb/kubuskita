# API — KubusKita (FastAPI)

- **Base URL:** `https://kubuskita-api.onrender.com` (produksi) · `http://localhost:8000` (lokal)
- **Format:** JSON, UTF-8. Semua endpoint selain `/health` dan `/auth/login` memerlukan header `Authorization: Bearer <token>`.
- **Dokumentasi otomatis:** `/docs` (Swagger UI) aktif saat lokal; dimatikan di produksi.
- **Angka:** desimal memakai koma (`1,728`); titik dianggap pemisah ribuan (`1.728` = 1728). Frontend memakai papan angka sendiri; backend tetap menormalkan. Respons memakai `number` JSON dan `display` (string format Indonesia).

## Format galat
```json
{ "error": { "code": "INVALID_CODE", "message": "Kode tidak dikenal. Periksa lagi kartumu." } }
```
| HTTP | code | Arti |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Input tidak valid |
| 401 | `INVALID_CODE` / `TOKEN_EXPIRED` | Kode salah / sesi habis |
| 404 | `NOT_FOUND` | Sumber tidak ada |
| 409 | `INSTANCE_CLOSED` | Soal sudah selesai dijawab |
| 429 | `RATE_LIMITED` | Terlalu banyak percobaan |

`message` selalu dalam Bahasa Indonesia ramah siswa, karena boleh ditampilkan langsung.

---

## 1. Sistem
### `GET /health`
`200 {"status":"ok","version":"0.1.0"}` — juga dipakai untuk "membangunkan" server.

## 2. Autentikasi
### `POST /auth/login`
```json
// request
{ "code": "7a-m4kp" }
// 200
{ "token": "eyJ...", "expires_at": "2026-12-12T08:00:00Z",
  "student": { "id": "uuid", "alias": "Siswa 07", "class_name": "7A", "diagnostic_done": false } }
```
Batas: 5 permintaan/menit/IP.

### `GET /me`
Data siswa saat ini (sama dengan objek `student` di atas).

## 3. Diagnostik
### `GET /diagnostic`
Mengembalikan 6 soal Cek Kesiapan (tanpa kunci).
```json
{ "items": [ { "id": "D1", "skill": "perkalian", "prompt": "12 × 12 = …", "input": "number" } ] }
```
### `POST /diagnostic/submit`
```json
// request
{ "answers": [ { "id": "D1", "answer": "144" } ] }
// 200
{ "skills": { "perkalian": true, "pangkat3": false, "desimal": true, "konversi": false },
  "warmups": ["pangkat3", "konversi"], "start_module": "M1" }
```

## 4. Konten
### `GET /modules`
```json
{ "modules": [ { "id": "M2", "title": "Makna Volume", "order": 2,
  "status": "recommended", "progress": 0.4, "est_minutes": 10 } ] }
```
`status` ∈ `locked | available | recommended | done`.

### `GET /modules/{module_id}`
Segmen materi. (Isi juga dibundel di frontend untuk offline; endpoint ini sumber versi terbaru.)
```json
{ "id": "M2", "version": 3, "segments": [
  { "id": "M2-S1", "type": "text_visual", "text": "…", "scene": "unit_cube_stack", "scene_props": {"s": 3} },
  { "id": "M2-S4", "type": "worked_example", "example_id": "WE-M2-1" },
  { "id": "M2-S5", "type": "self_explain", "prompt": "…", "options": ["…"] } ] }
```

## 5. Soal & jawaban
### `GET /items/next?module=M3&level=mudah&set_id=...`
Membuat *item instance* baru (parameter disimpan di server).
```json
{ "instance_id": "uuid", "set_id": "uuid", "position": 2, "set_size": 4,
  "template_id": "M3-T02", "level": "mudah", "context": "kotak_kado",
  "literacy_process": "menerapkan",
  "stem": "Sebuah kotak kado berbentuk kubus.", "question": "Berapa volume kotak kado itu?",
  "scene": "cube_explorer", "scene_props": { "s": 15, "unit": "cm" },
  "steps": [ { "key": "s", "label": "Panjang rusuk", "input": "number", "unit": "cm" },
             { "key": "V", "label": "Volume", "input": "number", "unit": "cm³" } ],
  "markable_tokens": null }
```
Untuk soal cerita (`M6`), `steps` mengikuti urutan Pemecah Soal Bertahap, dan `markable_tokens` berisi potongan teks yang bisa ditandai:
```json
"markable_tokens": [ { "i": 4, "text": "1,2 m" }, { "i": 11, "text": "liter" } ]
```

### `POST /attempts`
```json
// request
{ "instance_id": "uuid", "step": "V", "answer": "45", "hints_used": 0, "time_ms": 18400,
  "marks": [ { "i": 4, "label": "rusuk" } ] }
// 200 — salah dengan miskonsepsi
{ "correct": false, "misconception": "MC-S3",
  "feedback": "Kamu menghitung 15 × 3. Volume itu s × s × s, bukan s × 3. Lihat tumpukan kubusnya.",
  "show_scene": { "scene": "compare_s3", "props": { "s": 15 } },
  "can_retry": true, "next_step": null }
// 200 — benar
{ "correct": true, "misconception": null, "feedback": "Tepat! 15 × 15 × 15 = 3.375 cm³.",
  "next_step": "cek", "instance_done": false }
```
Siswa boleh mencoba ulang langkah yang sama maksimal 2 kali; setelah itu pembahasan ditampilkan.

### `POST /attempts/batch`
Unggah antrean offline: `{ "attempts": [ ...objek attempt + "client_ts" ] }` → `{ "accepted": 12, "rejected": [] }`.

### `GET /items/{instance_id}/hint?level=1`
```json
{ "level": 1, "text": "Angka mana yang menunjukkan panjang rusuk?", "max_level": 3 }
```
Level 1 = pertanyaan pemantik, 2 = langkah, 3 = contoh langkah terisi. Penggunaan dicatat.

### `GET /items/{instance_id}/solution`
Pembahasan langkah demi langkah (hanya setelah instance selesai atau 2× salah).

## 6. Progres & refleksi
### `POST /sets/{set_id}/effort`
```json
{ "rating": 6 }   // 1 = sangat ringan … 9 = sangat berat
```
### `POST /self-explanations`
`{ "segment_id": "M2-S5", "choice": 2, "text": "opsional" }`
### `GET /progress`
```json
{ "modules": { "M1": {"done": true, "accuracy": 0.9}, "M3": {"done": false, "accuracy": 0.5} },
  "fading_level": { "M3": 2 }, "misconceptions_recent": ["MC-UNIT"] }
```

## 7. Kode miskonsepsi
| Kode | Pola jawaban salah | Contoh (s = 5) |
|---|---|---|
| MC-S3 | `3 × s` | 15 |
| MC-S2 | `s²` (luas satu sisi) | 25 |
| MC-LP | `6 × s²` (luas permukaan) | 150 |
| MC-UNIT10 | konversi dikali/dibagi 10 atau 100, bukan 1000 | 1,728 m³ → 17,28 L |
| MC-DEC | posisi koma bergeser | 1,728 → 17,28 / 0,1728 |
| MC-INC | berhenti sebelum langkah akhir (mis. belum ke liter) | menjawab 1,728 saat ditanya liter |
| MC-RUSUK | memakai angka yang bukan rusuk dari cerita | memakai tinggi air, bukan rusuk |
| MC-ROOT | menganggap akar pangkat tiga = V/3 | V = 343 → 114,3 |
| MC-VL | memakai volume padahal diminta luas permukaan (membungkus) | 125 saat ditanya luas kertas |
| MC-FRAC | lupa mengalikan bagian yang terisi (wadah terisi sebagian) | volume penuh saat diisi ¾ |
| MC-SCALE | menganggap rusuk 2× → volume 2× | "2 kali" |

> Catatan implementasi (v0.1): respons `POST /attempts` juga memuat `display` (jawaban yang dicatat bila langkah selesai) dan `set_id`. Setelah 3 kali salah pada satu langkah, `revealed` berisi jawaban benar dan siswa lanjut ke langkah berikutnya. Soal dan kunci dibuat dari templat Python di `backend/app/services/item_generator.py`.

## 8. Endpoint peneliti (dilindungi `X-Admin-Key`, tidak dipakai frontend)
- `GET /admin/export/attempts.csv`
- `GET /admin/export/effort.csv`

Skrip `backend/scripts/export_csv.py` memanggil endpoint ini atau langsung ke Supabase.
