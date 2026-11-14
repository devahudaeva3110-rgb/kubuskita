"""Ekspor data penelitian dari Supabase ke folder CSV (tanpa identitas siswa).

Contoh:  python scripts/export_csv.py --out data_export
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import get_settings  # noqa: E402
from app.repo.supabase_rest import SupabaseRepo  # noqa: E402
from app.routers.admin import EXPORTABLE, to_csv  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="data_export")
    args = parser.parse_args()
    settings = get_settings()
    if not settings.use_supabase:
        sys.exit("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi di backend/.env")
    repo = SupabaseRepo(settings.supabase_url, settings.supabase_key)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for table in EXPORTABLE:
        rows = repo.export_table(table)
        (out / f"{table}.csv").write_text(to_csv(rows), encoding="utf-8")
        print(f"{table}: {len(rows)} baris")


if __name__ == "__main__":
    main()
