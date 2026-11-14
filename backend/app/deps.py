from __future__ import annotations

import jwt
from fastapi import Depends, Header

from .config import Settings, get_settings
from .errors import ApiError
from .repo import get_repo
from .services.auth import decode_token


def repo_dep():
    return get_repo()


def current_student(
    authorization: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
    repo=Depends(repo_dep),
) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise ApiError(401, "TOKEN_EXPIRED", "Silakan masuk dengan kode siswamu.")
    try:
        payload = decode_token(authorization.split(" ", 1)[1], settings.jwt_secret)
    except jwt.ExpiredSignatureError:
        raise ApiError(401, "TOKEN_EXPIRED", "Sesi habis. Silakan masuk lagi dengan kodemu.")
    except jwt.InvalidTokenError:
        raise ApiError(401, "TOKEN_EXPIRED", "Silakan masuk lagi dengan kodemu.")
    student = repo.get_student(payload["sub"])
    if not student:
        raise ApiError(401, "INVALID_CODE", "Akun tidak ditemukan. Masuk lagi dengan kodemu.")
    return student


def admin_guard(x_admin_key: str | None = Header(default=None), settings: Settings = Depends(get_settings)) -> None:
    if not settings.admin_key or x_admin_key != settings.admin_key:
        raise ApiError(403, "FORBIDDEN", "Kunci admin salah.")
