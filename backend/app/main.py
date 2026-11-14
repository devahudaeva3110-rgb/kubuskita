"""KubusKita API (FastAPI). Jalankan: uvicorn app.main:app --reload"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .config import get_settings
from .errors import install_handlers
from .repo import get_repo
from .routers import admin, auth, diagnostic, items, learning, literacy

settings = get_settings()

app = FastAPI(
    title="KubusKita API",
    version=__version__,
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None,
    openapi_url=None if settings.is_production else "/openapi.json",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)
install_handlers(app)

for r in (auth.router, diagnostic.router, learning.router, items.router, literacy.router, admin.router):
    app.include_router(r)


@app.get("/health")
def health():
    """Juga dipakai untuk 'membangunkan' server gratis dan menjaga proyek Supabase tetap aktif."""
    repo = get_repo()
    mode = "supabase" if settings.use_supabase else "demo"
    if settings.use_supabase:
        try:
            repo.find_student_by_hash("ping")  # query ringan
        except Exception:
            return {"status": "degraded", "version": __version__, "mode": mode}
    return {"status": "ok", "version": __version__, "mode": mode}
