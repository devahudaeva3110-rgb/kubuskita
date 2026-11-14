"""Hapus seluruh data satu siswa (permintaan hapus data, docs/privasi-keamanan.md §2).

Contoh:  python scripts/delete_student.py --class 8A --alias "Siswa 07"
Tabel turunan ikut terhapus lewat ON DELETE CASCADE.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import get_settings  # noqa: E402
from app.repo.supabase_rest import SupabaseRepo  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--class", dest="class_name", required=True)
    parser.add_argument("--alias", required=True)
    args = parser.parse_args()
    settings = get_settings()
    if not settings.use_supabase:
        sys.exit("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi di backend/.env")
    repo = SupabaseRepo(settings.supabase_url, settings.supabase_key)
    classes = repo._select("classes", {"name": f"eq.{args.class_name}"})
    targets = [s for c in classes for s in repo._select("students", {"class_id": f"eq.{c['id']}", "alias": f"eq.{args.alias}"})]
    if not targets:
        sys.exit("Siswa tidak ditemukan.")
    if input(f"Hapus {len(targets)} data siswa '{args.alias}' kelas {args.class_name}? Ketik YA: ") != "YA":
        sys.exit("Dibatalkan.")
    for s in targets:
        repo.client.delete("/students", params={"id": f"eq.{s['id']}"}).raise_for_status()
    print("Data siswa dihapus.")


if __name__ == "__main__":
    main()
