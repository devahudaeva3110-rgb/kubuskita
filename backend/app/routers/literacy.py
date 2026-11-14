"""Tes literasi matematika (pretest/posttest) — jawaban uraian, dinilai peneliti dengan rubrik."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from ..content.catalog import LITERACY_TEST, TEST_KINDS
from ..deps import current_student, repo_dep
from ..errors import ApiError
from ..schemas import TestIn

router = APIRouter(tags=["literacy-test"])


def check_kind(kind: str) -> None:
    if kind not in TEST_KINDS:
        raise ApiError(404, "NOT_FOUND", "Tes tidak ditemukan.")


@router.get("/tests/{kind}")
def get_test(kind: str, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    check_kind(kind)
    done = any(t["kind"] == kind for t in repo.list_tests(student["id"]))
    items = [{k: v for k, v in item.items() if k != "max_score"} for item in LITERACY_TEST]
    return {"kind": kind, "done": done, "items": items}


@router.post("/tests/{kind}/submit")
def submit_test(kind: str, body: TestIn, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    check_kind(kind)
    valid_ids = {item["id"] for item in LITERACY_TEST}
    answers = {a.id: a.text for a in body.answers if a.id in valid_ids}
    repo.save_test({"student_id": student["id"], "kind": kind, "answers": answers, "duration_ms": body.duration_ms})
    return {"ok": True}
