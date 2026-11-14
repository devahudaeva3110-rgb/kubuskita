"""Kode siswa (login tanpa email) dan token JWT."""
from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

import jwt

# Tanpa 0, 1, I, O agar tidak tertukar saat dibaca dari kartu.
ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"


def normalize_code(raw: str) -> str:
    """'8a m4kp' / '8AM4KP' / '8a-m4kp' -> '8A-M4KP'."""
    s = "".join(ch for ch in str(raw).upper() if ch.isalnum())
    if len(s) < 3:
        return s
    return f"{s[:2]}-{s[2:]}"


def hash_code(code: str, pepper: str) -> str:
    return hashlib.sha256(f"{pepper}:{normalize_code(code)}".encode()).hexdigest()


def generate_code(class_prefix: str, length: int = 4) -> str:
    body = "".join(secrets.choice(ALPHABET) for _ in range(length))
    return normalize_code(f"{class_prefix}{body}")


def create_token(student_id: str, class_id: str, secret: str, days: int, now: datetime | None = None) -> tuple[str, datetime]:
    now = now or datetime.now(timezone.utc)
    expires = now + timedelta(days=days)
    token = jwt.encode({"sub": student_id, "cls": class_id, "exp": expires}, secret, algorithm="HS256")
    return token, expires


def decode_token(token: str, secret: str) -> dict:
    """Melempar jwt.ExpiredSignatureError / jwt.InvalidTokenError bila tidak valid."""
    return jwt.decode(token, secret, algorithms=["HS256"])
