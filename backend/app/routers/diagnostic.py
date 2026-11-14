from __future__ import annotations

from fastapi import APIRouter, Depends

from ..content.catalog import DIAGNOSTIC, SKILLS
from ..deps import current_student, repo_dep
from ..schemas import DiagnosticIn
from ..services.numbers import approx_equal, parse_number

router = APIRouter(tags=["diagnostic"])


@router.get("/diagnostic")
def get_diagnostic(student: dict = Depends(current_student)):
    return {"items": [{"id": d["id"], "skill": d["skill"], "prompt": d["prompt"], "input": "number"} for d in DIAGNOSTIC]}


@router.post("/diagnostic/submit")
def submit_diagnostic(body: DiagnosticIn, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    given = {a.id: parse_number(a.answer) for a in body.answers}
    skills = {skill: True for skill in SKILLS}
    for item in DIAGNOSTIC:
        value = given.get(item["id"])
        if value is None or not approx_equal(value, item["answer"]):
            skills[item["skill"]] = False
    repo.save_diagnostic(student["id"], skills)
    repo.update_student(student["id"], {"diagnostic_done": True})
    return {"skills": skills, "warmups": [k for k, ok in skills.items() if not ok], "start_module": "M1"}
