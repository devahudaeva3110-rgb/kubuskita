"""Angka format Indonesia: koma = desimal, titik = pemisah ribuan."""
from __future__ import annotations

import math
import re

_THOUSANDS = re.compile(r"-?\d{1,3}(\.\d{3})+(,\d+)?")
_PLAIN = re.compile(r"-?\d+(,\d+)?")


def parse_number(raw: object) -> float | None:
    """Ubah teks jawaban siswa menjadi float. Mengembalikan None bila tidak valid.

    Contoh: "1,728" -> 1.728 · "1.728" -> 1728 · "3/4" -> 0.75 · "1.5" -> None (titik bukan desimal).
    """
    if raw is None:
        return None
    s = str(raw).strip().replace(" ", "").replace(" ", "")
    if not s:
        return None
    if "/" in s:
        left, _, right = s.partition("/")
        a, b = parse_number(left), parse_number(right)
        if a is None or b is None or b == 0:
            return None
        return a / b
    if "." in s:
        if not _THOUSANDS.fullmatch(s):
            return None
        s = s.replace(".", "")
    elif not _PLAIN.fullmatch(s):
        return None
    return float(s.replace(",", "."))


def approx_equal(a: float, b: float) -> bool:
    return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-9)


def format_id(x: float, max_decimals: int = 3) -> str:
    """Tulis angka dengan format Indonesia: 3375 -> "3.375", 15.625 -> "15,625"."""
    negative = x < 0
    text = f"{abs(x):.{max_decimals}f}".rstrip("0").rstrip(".")
    whole, _, frac = text.partition(".")
    groups: list[str] = []
    while len(whole) > 3:
        groups.insert(0, whole[-3:])
        whole = whole[:-3]
    groups.insert(0, whole)
    out = ".".join(groups) + ("," + frac if frac else "")
    return ("-" if negative and out != "0" else "") + out
