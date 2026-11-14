"""Latihan: ambil soal, kirim jawaban per langkah, petunjuk, pembahasan."""
from __future__ import annotations

import random
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query

from ..deps import current_student, repo_dep
from ..errors import ApiError
from ..schemas import AttemptBatchIn, AttemptIn
from ..services import misconceptions as mc
from ..services.item_generator import REGISTRY, pick_template
from ..services.pathing import SET_PLANS, outcome_of, set_plan, update_fading
from ..services.scoring import display_answer, evaluate_step

router = APIRouter(tags=["items"])
MAX_TRIES = 3  # percobaan ke-3 yang salah → jawaban ditunjukkan, siswa lanjut


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_progress_row(repo, student_id: str, module_id: str) -> dict:
    for row in repo.get_progress(student_id):
        if row["module_id"] == module_id:
            return row
    return {"student_id": student_id, "module_id": module_id, "fading_level": 1, "good_streak": 0, "bad_streak": 0, "sets_done": 0, "done": False, "accuracy": None}


def public_view(inst: dict, item_set: dict, fading_level: int) -> dict:
    spec = inst["spec"]
    steps = spec["steps"]
    tmpl = REGISTRY[inst["template_id"]]
    current = inst["current_step"]
    return {
        "instance_id": inst["id"],
        "set_id": item_set["id"],
        "module_id": inst["module_id"],
        "position": inst["position"] + 1,
        "set_size": item_set["size"],
        "template_id": inst["template_id"],
        "level": inst["level"],
        "context": tmpl.context,
        "literacy_process": list(tmpl.process),
        "stem_parts": spec["stem_parts"],
        "question_parts": spec["question_parts"],
        "steps": steps,
        "current_step": steps[current]["key"] if current < len(steps) else None,
        "done_steps": [{"key": s["key"], "display": inst["answers"].get(s["key"], "")} for s in steps[:current]],
        "scene": spec["scene"],
        "scene_props": spec["scene_props"],
        "guide": spec["hints"][0] if fading_level == 1 else None,
        "hint_mode": "after_wrong" if fading_level >= 3 else "open",
        "hints_used": inst["hints_used"],
        "max_hint_level": len(spec["hints"]),
        "status": inst["status"],
    }


def owned_instance(repo, instance_id: str, student_id: str) -> dict:
    inst = repo.get_instance(instance_id)
    if not inst or inst["student_id"] != student_id:
        raise ApiError(404, "NOT_FOUND", "Soal tidak ditemukan.")
    return inst


@router.get("/items/next")
def next_item(module: str = Query(...), student: dict = Depends(current_student), repo=Depends(repo_dep)):
    if module not in SET_PLANS:
        raise ApiError(404, "NOT_FOUND", "Modul tidak ditemukan.")
    sid = student["id"]
    item_set = repo.find_open_set(sid, module, "latihan")
    if not item_set:
        plan = set_plan(module)
        item_set = repo.create_set({"student_id": sid, "module_id": module, "kind": "latihan", "size": len(plan), "plan": plan})
    instances = repo.list_instances(item_set["id"])
    fading = get_progress_row(repo, sid, module)["fading_level"]
    for inst in instances:
        if inst["status"] == "open":
            return public_view(inst, item_set, fading)
    if len(instances) >= item_set["size"]:
        if not item_set.get("finished_at"):
            repo.update_set(item_set["id"], {"finished_at": now_iso()})
        return {"set_done": True, "set_id": item_set["id"]}
    rng = random.Random()
    used = {i["template_id"] for i in instances}
    tmpl = pick_template(module, item_set["plan"][len(instances)], used, rng)
    built = tmpl.build(rng)
    inst = repo.create_instance({
        "set_id": item_set["id"], "student_id": sid, "module_id": module, "template_id": tmpl.id,
        "level": tmpl.level, "position": len(instances), "spec": built.to_spec(), "current_step": 0,
        "answers": {}, "step_tries": {}, "wrong_count": 0, "hints_used": 0, "max_hint": 0,
        "revealed_count": 0, "status": "open",
    })
    return public_view(inst, item_set, fading)


def finish_instance(repo, inst: dict, student_id: str) -> bool:
    """Perbarui fading & set. Mengembalikan True bila set selesai."""
    progress = get_progress_row(repo, student_id, inst["module_id"])
    outcome = outcome_of(inst["wrong_count"], inst["max_hint"])
    level, good, bad = update_fading(progress["fading_level"], progress["good_streak"], progress["bad_streak"], outcome)
    progress.update({"fading_level": level, "good_streak": good, "bad_streak": bad})
    item_set = repo.get_set(inst["set_id"])
    instances = repo.list_instances(inst["set_id"])
    set_done = len(instances) >= item_set["size"] and all(i["status"] != "open" for i in instances)
    if set_done:
        clean = sum(1 for i in instances if i["wrong_count"] == 0 and i["max_hint"] == 0)
        repo.update_set(item_set["id"], {"finished_at": now_iso(), "clean_count": clean})
        progress.update({"sets_done": progress["sets_done"] + 1, "done": True, "accuracy": round(clean / item_set["size"], 3)})
    repo.upsert_progress(progress)
    return set_done


def process_attempt(body: AttemptIn, student: dict, repo) -> dict:
    inst = owned_instance(repo, body.instance_id, student["id"])
    if inst["status"] != "open":
        raise ApiError(409, "INSTANCE_CLOSED", "Soal ini sudah selesai. Lanjut ke soal berikutnya.")
    spec = inst["spec"]
    steps = spec["steps"]
    step = steps[inst["current_step"]]
    if body.step != step["key"]:
        raise ApiError(400, "STEP_ORDER", "Kerjakan langkah sesuai urutan, ya.")
    key = step["key"]
    marks = [m.model_dump() for m in body.marks] if body.marks else None
    result = evaluate_step(step, spec["expected"].get(key), spec["wrong"].get(key, []), body.answer, marks, spec["mark_targets"])
    if not result.valid:
        msg = "Tulis angka saja. Pakai koma untuk desimal, contoh 1,5." if step["kind"] == "number" else "Pilih salah satu jawaban."
        raise ApiError(400, "VALIDATION_ERROR", msg)

    tries = inst["step_tries"].get(key, 0) + 1
    inst["step_tries"][key] = tries
    repo.add_attempt({
        "instance_id": inst["id"], "student_id": student["id"], "module_id": inst["module_id"],
        "template_id": inst["template_id"], "step": key, "answer_raw": body.answer, "correct": result.correct,
        "misconception": result.misconception, "try_no": tries, "hints_used": inst["hints_used"],
        "time_ms": body.time_ms, "marks": marks, "client_ts": body.client_ts,
    })

    expected_display = display_answer(step, spec["expected"].get(key))
    revealed = None
    if result.correct:
        feedback = "Tepat!" if step["kind"] == "mark" else f"Tepat! {expected_display}."
        advance = True
    else:
        inst["wrong_count"] += 1
        feedback = "Belum lengkap. Tandai juga kata yang ditanyakan." if (step["kind"] == "mark" and not result.misconception) else mc.feedback_for(result.misconception)
        advance = tries >= MAX_TRIES
        if advance:
            revealed = expected_display
            inst["revealed_count"] += 1
            feedback += f" Jawaban yang benar: {expected_display}."

    instance_done = False
    set_done = False
    if advance:
        inst["answers"][key] = expected_display
        inst["current_step"] += 1
        if inst["current_step"] >= len(steps):
            inst["status"] = "done"
            instance_done = True
    repo.update_instance(inst["id"], {k: inst[k] for k in ("step_tries", "wrong_count", "answers", "current_step", "status", "revealed_count")})
    if instance_done:
        set_done = finish_instance(repo, inst, student["id"])

    scene = mc.SCENES.get(result.misconception or "")
    return {
        "correct": result.correct,
        "misconception": result.misconception,
        "feedback": feedback,
        "show_scene": {"scene": scene, "props": spec["scene_props"] if scene == spec["scene"] else {}} if scene else None,
        "can_retry": (not result.correct) and not advance,
        "revealed": revealed,
        "display": expected_display if advance else None,
        "next_step": steps[inst["current_step"]]["key"] if not instance_done else None,
        "instance_done": instance_done,
        "set_done": set_done,
        "set_id": inst["set_id"],
    }


@router.post("/attempts")
def post_attempt(body: AttemptIn, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    return process_attempt(body, student, repo)


@router.post("/attempts/batch")
def post_attempt_batch(body: AttemptBatchIn, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    accepted, rejected = 0, []
    for i, attempt in enumerate(body.attempts):
        try:
            process_attempt(attempt, student, repo)
            accepted += 1
        except ApiError as exc:
            rejected.append({"index": i, "code": exc.code})
    return {"accepted": accepted, "rejected": rejected}


@router.get("/items/{instance_id}/hint")
def get_hint(instance_id: str, level: int = Query(ge=1, le=3), student: dict = Depends(current_student), repo=Depends(repo_dep)):
    inst = owned_instance(repo, instance_id, student["id"])
    hints = inst["spec"]["hints"]
    if level > min(len(hints), inst["hints_used"] + 1):
        raise ApiError(400, "VALIDATION_ERROR", "Buka petunjuk secara berurutan.")
    if inst["status"] == "open" and level > inst["hints_used"]:
        repo.add_hint_use({"instance_id": inst["id"], "student_id": student["id"], "level": level})
        repo.update_instance(inst["id"], {"hints_used": level, "max_hint": max(inst["max_hint"], level)})
    return {"level": level, "text": hints[level - 1], "max_level": len(hints)}


@router.get("/items/{instance_id}/solution")
def get_solution(instance_id: str, student: dict = Depends(current_student), repo=Depends(repo_dep)):
    inst = owned_instance(repo, instance_id, student["id"])
    if inst["status"] == "open":
        raise ApiError(409, "INSTANCE_OPEN", "Selesaikan dulu soalnya, ya.")
    steps = inst["spec"]["steps"]
    wrong_steps = [s["key"] for s in steps if inst["step_tries"].get(s["key"], 1) > 1]
    return {"steps": inst["spec"]["solution"], "wrong_steps": wrong_steps, "answers": inst["answers"]}
