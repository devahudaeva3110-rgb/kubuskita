"""Konfigurasi dari environment variable (atau file backend/.env)."""
from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
DEV_SECRET = "dev-secret-jangan-dipakai-di-produksi"


def _load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


@dataclass(frozen=True)
class Settings:
    env: str
    supabase_url: str
    supabase_key: str
    jwt_secret: str
    code_pepper: str
    admin_key: str
    cors_origins: tuple[str, ...]
    token_days: int = 30

    @property
    def use_supabase(self) -> bool:
        return bool(self.supabase_url and self.supabase_key)

    @property
    def is_production(self) -> bool:
        return self.env == "production"


@lru_cache
def get_settings() -> Settings:
    _load_dotenv(ENV_FILE)
    settings = Settings(
        env=os.getenv("ENV", "development"),
        supabase_url=os.getenv("SUPABASE_URL", "").rstrip("/"),
        supabase_key=os.getenv("SUPABASE_SERVICE_ROLE_KEY", ""),
        jwt_secret=os.getenv("JWT_SECRET", DEV_SECRET),
        code_pepper=os.getenv("CODE_PEPPER", "dev-pepper"),
        admin_key=os.getenv("ADMIN_KEY", ""),
        cors_origins=tuple(
            o.strip()
            for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
            if o.strip()
        ),
    )
    if settings.is_production and settings.jwt_secret in ("", DEV_SECRET):
        raise RuntimeError("JWT_SECRET wajib diisi di produksi.")
    return settings
