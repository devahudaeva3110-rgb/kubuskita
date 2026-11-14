"""Ekspor data penelitian (CSV). Dilindungi header X-Admin-Key. Tidak dipakai frontend."""
from __future__ import annotations

import csv
import io
import json

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from ..deps import admin_guard, repo_dep
from ..errors import ApiError

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(admin_guard)])
EXPORTABLE = ("attempts", "effort_ratings", "test_answers", "item_sets", "module_progress", "diagnostic_results", "self_explanations", "hint_uses")


def to_csv(rows: list[dict]) -> str:
    if not rows:
        return ""
    columns = sorted({k for r in rows for k in r.keys()} - {"spec", "code_hash"})
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=columns, extrasaction="ignore")
    writer.writeheader()
    for r in rows:
        writer.writerow({k: json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else v for k, v in r.items()})
    return buf.getvalue()


@router.get("/export/{table}.csv")
def export_csv(table: str, repo=Depends(repo_dep)):
    if table not in EXPORTABLE:
        raise ApiError(404, "NOT_FOUND", "Tabel tidak bisa diekspor.")
    return Response(content=to_csv(repo.export_table(table)), media_type="text/csv; charset=utf-8")
