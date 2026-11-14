"""Modul, progres, skala usaha mental, ringkasan set, penjelasan diri."""
from __future__ import annotations

from collections import Counter

from fastapi import APIRouter, Depends

from ..content.catalog import MODULE_IDS, MODULES
from ..deps import current_student, repo_dep
from ..errors import ApiError
from ..schemas import EffortIn, SelfExplanationIn
from ..services.misconceptions import REVIEW_TIPS
from ..services.pathing import module_statuses

router = APIRouter(tags=["learning"])


def _progress_map(repo, student_id: str) -> dict[str, dict]:
    return {row["module_id"]: row for row in repo.get_progress(student_id)}


@router.get("/modules")
def list_modules(student: dict = Depends(current_student), repo=Depends(repo_dep)):
    progress = _progress_map(repo, student["id"])
    statuses = module_statuses(MODULE_IDS, {m for m, r in progress.items() if r.get("done")})
    return {
        "modules": [
            {**m, "order": i + 1, "status": statuses[m["id"]], "sets_done": progress.get(m["id"], {}).get("sets_done", 0)}
            for i, m in enumerate(MODULES)
        ]
    }


@router.get("/progress")
def get_progress(student: dict = Depends(current_student), repo=Depends(repo_dep)):
    progress = _progress_map(repo, student["id"])
    recent = [a["misconception"] for a in repo.list_attempts(student["id"], limit=30) if a.get("misconception")]
    tests = {t["kind"]: True for t in repo.list_tests(student["id"])}
    return {
        "modules": {mid: {"done": bool(r.get("done")), "accuracy": r.get("accuracy"), "sets_done": r.get("sets_done", 0)} for mid, r in progress.items()},
        "fading_level": {mid: r.get("fading_level", 1) for mid, r in progress.items()},
        "misconceptions_recent": sorted(set(recent)),
        "tests": {"pretest": tests.get("pretest", False), "posttest": tests.get("posttest", False)},
        "diagnostic_done": bool(student.get("diagnostic_done")),
    }


def owned_set(repo, set_id: str, student_id: str) -> dict:
    item_set = repo.get_set(set_id)
    if not item_set or item_set["student_id"] != student_id:
        raise ApiError(404, "NOT_FOUND", "Set latihan tidak ditemukan.")
    return item_set


@router.post("/sets/{set_id}/effort")
def post_effort(set_id: str, body: EffortIn, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    item_set = owned_set(repo, set_id, student["id"])
    repo.save_effort({"set_id": set_id, "student_id": student["id"], "module_id": item_set["module_id"], "rating": body.rating})
    return {"ok": True}


@router.get("/sets/{set_id}/summary")
def set_summary(set_id: str, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    item_set = owned_set(repo, set_id, student["id"])
    instances = repo.list_instances(set_id)
    ids = {i["id"] for i in instances}
    codes = Counter(
        a["misconception"] for a in repo.list_attempts(student["id"], limit=500)
        if a["instance_id"] in ids and a.get("misconception")
    )
    top = codes.most_common(1)[0][0] if codes else None
    return {
        "module_id": item_set["module_id"],
        "total": len(instances),
        "clean": sum(1 for i in instances if i["wrong_count"] == 0 and i["max_hint"] == 0),
        "with_help": sum(1 for i in instances if i["wrong_count"] > 0 or i["max_hint"] > 0),
        "top_misconception": top,
        "review_tip": REVIEW_TIPS.get(top) if top else None,
        "effort_done": repo.get_effort(set_id) is not None,
    }


@router.post("/self-explanations")
def post_self_explanation(body: SelfExplanationIn, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    repo.add_self_explanation({"student_id": student["id"], **body.model_dump()})
    return {"ok": True}
