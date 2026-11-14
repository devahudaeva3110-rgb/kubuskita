from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Request

from ..config import Settings, get_settings
from ..deps import current_student, repo_dep
from ..errors import ApiError
from ..schemas import LoginIn
from ..services.auth import create_token, hash_code, normalize_code
from ..services.ratelimit import RateLimiter

router = APIRouter(tags=["auth"])
login_limiter = RateLimiter(limit=5, window_s=60)


def student_public(s: dict) -> dict:
    return {
        "id": s["id"],
        "alias": s["alias"],
        "class_name": s.get("class_name", ""),
        "diagnostic_done": bool(s.get("diagnostic_done")),
    }


@router.post("/auth/login")
def login(body: LoginIn, request: Request, settings: Settings = Depends(get_settings), repo=Depends(repo_dep)):
    ip = request.client.host if request.client else "unknown"
    if not login_limiter.allow(ip):
        raise ApiError(429, "RATE_LIMITED", "Terlalu banyak percobaan. Tunggu 1 menit, lalu coba lagi.")
    code = normalize_code(body.code)
    student = repo.find_student_by_hash(hash_code(code, settings.code_pepper))
    if not student:
        raise ApiError(401, "INVALID_CODE", "Kode tidak dikenal. Periksa lagi kartumu, contoh 8A-M4KP.")
    token, expires = create_token(student["id"], student["class_id"], settings.jwt_secret, settings.token_days)
    repo.update_student(student["id"], {"last_seen_at": datetime.now(timezone.utc).isoformat()})
    return {"token": token, "expires_at": expires.isoformat(), "student": student_public(student)}


@router.get("/me")
def me(student: dict = Depends(current_student)):
    return student_public(student)
