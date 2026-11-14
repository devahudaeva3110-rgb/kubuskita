"""Penyimpanan data. Dua implementasi dengan metode yang sama:

- MemoryRepo   : mode demo / test (data hilang saat server mati)
- SupabaseRepo : produksi, lewat REST API Supabase (PostgREST)

Metode: find_student_by_hash, get_student, update_student, add_student, add_class,
create_set, get_set, update_set, find_open_set, list_sets,
create_instance, get_instance, update_instance, list_instances,
add_attempt, list_attempts, add_hint_use, save_diagnostic,
get_progress, upsert_progress, save_effort, get_effort,
add_self_explanation, save_test, list_tests, export_table.
"""
from __future__ import annotations

from functools import lru_cache

from ..config import get_settings
from ..services.auth import hash_code
from .memory import MemoryRepo


@lru_cache
def get_repo():
    settings = get_settings()
    if settings.use_supabase:
        from .supabase_rest import SupabaseRepo

        return SupabaseRepo(settings.supabase_url, settings.supabase_key)
    repo = MemoryRepo()
    seed_demo(repo, settings.code_pepper)
    return repo


def seed_demo(repo: MemoryRepo, pepper: str) -> None:
    """Akun demo untuk dicoba: kode 8A-TEST (dan 8A-DEMO)."""
    cls = repo.add_class({"name": "8A", "school_code": "DEMO"})
    for i, code in enumerate(["8A-TEST", "8A-DEMO"], start=1):
        repo.add_student({"class_id": cls["id"], "code_hash": hash_code(code, pepper), "alias": f"Siswa {i:02d}"})
