"""Jalur belajar: rencana set latihan, fading petunjuk, status modul."""
from __future__ import annotations

# Komposisi set per modul (3–5 soal, T-18). Nilai = level soal per posisi.
SET_PLANS: dict[str, list[str]] = {
    "M1": ["mudah", "mudah", "mudah"],
    "M2": ["mudah", "mudah", "mudah"],
    "M3": ["mudah", "mudah", "sedang", "sedang"],
    "M4": ["sedang", "sedang", "sedang"],
    "M5": ["sedang", "sedang", "sedang", "sedang"],
    "M6": ["sedang", "sedang", "sulit", "sulit"],
}

GOOD, BAD, NEUTRAL = "good", "bad", "neutral"


def set_plan(module_id: str) -> list[str]:
    return list(SET_PLANS[module_id])


def outcome_of(wrong_count: int, max_hint: int) -> str:
    """good = benar tanpa salah & tanpa petunjuk; bad = ≥2 salah atau petunjuk tingkat 3."""
    if wrong_count == 0 and max_hint == 0:
        return GOOD
    if wrong_count >= 2 or max_hint >= 3:
        return BAD
    return NEUTRAL


def update_fading(level: int, good: int, bad: int, outcome: str) -> tuple[int, int, int]:
    """Level 1 = dibimbing (petunjuk awal tampil), 2 = petunjuk bisa dibuka, 3 = mandiri.

    2 soal baik berturut-turut → naik; 2 soal buruk berturut-turut → turun (docs/database.md §3).
    """
    if outcome == GOOD:
        good, bad = good + 1, 0
    elif outcome == BAD:
        good, bad = 0, bad + 1
    else:
        good, bad = 0, 0
    if good >= 2:
        level, good = min(3, level + 1), 0
    if bad >= 2:
        level, bad = max(1, level - 1), 0
    return level, good, bad


def module_statuses(module_ids: list[str], done: set[str]) -> dict[str, str]:
    """Semua modul terbuka (siswa mengatur sendiri), satu modul disarankan: yang pertama belum selesai."""
    statuses: dict[str, str] = {}
    recommended_given = False
    for mid in module_ids:
        if mid in done:
            statuses[mid] = "done"
        elif not recommended_given:
            statuses[mid] = "recommended"
            recommended_given = True
        else:
            statuses[mid] = "available"
    return statuses
