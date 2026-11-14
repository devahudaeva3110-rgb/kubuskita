"""Buat kode siswa untuk satu kelas dan simpan ke Supabase.

Contoh:  python scripts/generate_codes.py --class 8A --school SMP-A --count 32 --out kode_8A.csv

File CSV berisi KODE ASLI → cetak untuk dibagikan, simpan offline, JANGAN di-commit.
Database hanya menyimpan hash kode.
"""
from __future__ import annotations

import argparse
import csv
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import get_settings  # noqa: E402
from app.repo.supabase_rest import SupabaseRepo  # noqa: E402
from app.services.auth import generate_code, hash_code  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--class", dest="class_name", required=True, help="nama kelas, mis. 8A")
    parser.add_argument("--school", default="SMP-A", help="kode sekolah anonim")
    parser.add_argument("--count", type=int, required=True)
    parser.add_argument("--group", default="uji_coba", help="label kelompok penelitian")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    settings = get_settings()
    if not settings.use_supabase:
        sys.exit("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi di backend/.env")
    repo = SupabaseRepo(settings.supabase_url, settings.supabase_key)
    cls = repo.add_class({"name": args.class_name, "school_code": args.school})

    prefix = "".join(ch for ch in args.class_name.upper() if ch.isalnum())[:2]
    used: set[str] = set()
    rows = []
    for n in range(1, args.count + 1):
        code = generate_code(prefix)
        while code in used:
            code = generate_code(prefix)
        used.add(code)
        alias = f"Siswa {n:02d}"
        repo.add_student({"class_id": cls["id"], "code_hash": hash_code(code, settings.code_pepper), "alias": alias, "group_label": args.group})
        rows.append({"no": n, "alias": alias, "kode": code, "nama_siswa_isi_manual": ""})

    with open(args.out, "w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    print(f"{len(rows)} kode dibuat untuk kelas {args.class_name} → {args.out}")


if __name__ == "__main__":
    main()
