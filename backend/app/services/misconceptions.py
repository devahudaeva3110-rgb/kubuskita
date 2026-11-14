"""Kode miskonsepsi, pesan umpan balik, dan adegan pembantu (lihat docs/api.md §7)."""
from __future__ import annotations

from typing import Any

from .numbers import approx_equal

MESSAGES: dict[str, str] = {
    "MC-S3": "Kamu mengalikan rusuk dengan 3. Volume itu s × s × s: panjang, lebar, dan tinggi. Lihat tumpukan kubusnya.",
    "MC-S2": "Itu baru satu lapisan (s × s). Masih ada lapisan lain sampai setinggi rusuk.",
    "MC-LP": "Itu luas permukaan (6 × s × s), untuk membungkus. Volume untuk mengisi: s × s × s.",
    "MC-VL": "Itu volume (untuk mengisi). Membungkus berarti menutup 6 sisi: 6 × s × s.",
    "MC-UNIT10": "Satuan volume berubah 1.000 kali tiap anak tangga, bukan 10 atau 100.",
    "MC-DEC": "Letak komanya bergeser. Hitung tanpa koma dulu, lalu hitung angka di belakang koma.",
    "MC-INC": "Hitunganmu benar, tapi belum selesai. Baca lagi: satuan apa yang ditanya?",
    "MC-ROOT": "Kamu membagi dengan 3. Cari bilangan yang jika dikali tiga kali hasilnya volume itu.",
    "MC-RUSUK": "Itu bukan rusuknya. Cari angka yang menunjukkan panjang sisi kubus.",
    "MC-SCALE": "Rusuk 2 kali berarti panjang, lebar, dan tinggi masing-masing 2 kali: 2 × 2 × 2 = 8.",
    "MC-FRAC": "Air hanya mengisi sebagian. Kalikan volume penuh dengan bagian yang terisi.",
}

GENERIC = "Belum tepat. Periksa lagi langkah ini, atau buka petunjuk."

# Adegan yang membantu memperbaiki miskonsepsi (ditampilkan lewat tombol "Lihat kenapa").
SCENES: dict[str, str] = {
    "MC-S3": "compare_s3",
    "MC-S2": "unit_cube_stack",
    "MC-LP": "fill_or_wrap",
    "MC-VL": "fill_or_wrap",
    "MC-UNIT10": "conversion_ladder",
    "MC-SCALE": "edge_scaling",
    "MC-FRAC": "water_tank",
}

# Untuk ringkasan set: "hal yang perlu diulang".
REVIEW_TIPS: dict[str, str] = {
    "MC-S3": "Ulangi materi Makna Volume: kenapa s × s × s, bukan s × 3.",
    "MC-S2": "Ulangi materi Makna Volume: hitung semua lapisan.",
    "MC-LP": "Bedakan mengisi (volume) dan membungkus (luas permukaan).",
    "MC-VL": "Bedakan mengisi (volume) dan membungkus (luas permukaan).",
    "MC-UNIT10": "Ulangi tangga satuan: tiap anak tangga × 1.000.",
    "MC-DEC": "Latih lagi perkalian desimal: hitung tanpa koma, lalu geser koma.",
    "MC-INC": "Biasakan membaca lagi satuan yang ditanya di akhir soal.",
    "MC-ROOT": "Ulangi tabel bilangan kubik 1³ sampai 10³.",
    "MC-RUSUK": "Latih menandai angka rusuk di soal cerita.",
    "MC-SCALE": "Ulangi: rusuk 2 kali, volume 8 kali.",
    "MC-FRAC": "Ingat: wadah terisi sebagian berarti volume penuh × bagian terisi.",
}


def detect(value: Any, wrong: list[tuple[Any, str]] | list[list[Any]]) -> str | None:
    """Cari kode miskonsepsi yang cocok dengan jawaban salah. Urutan daftar = prioritas."""
    for candidate, code in wrong:
        if isinstance(candidate, (int, float)) and isinstance(value, (int, float)) and not isinstance(candidate, bool):
            if approx_equal(float(value), float(candidate)):
                return code
        elif candidate == value:
            return code
    return None


def feedback_for(code: str | None) -> str:
    return MESSAGES.get(code, GENERIC) if code else GENERIC
