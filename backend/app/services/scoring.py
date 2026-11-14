"""Penilaian satu langkah jawaban (hanya di backend)."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .misconceptions import detect
from .numbers import approx_equal, format_id, parse_number

MARK_LABELS = ("rusuk", "ditanya", "penting", "tidak perlu")


@dataclass
class StepResult:
    valid: bool
    correct: bool = False
    misconception: str | None = None


def evaluate_number(expected: float, wrong: list, answer: str) -> StepResult:
    value = parse_number(answer)
    if value is None:
        return StepResult(valid=False)
    if approx_equal(value, float(expected)):
        return StepResult(valid=True, correct=True)
    return StepResult(valid=True, misconception=detect(value, wrong))


def evaluate_choice(expected: int, wrong: list, answer: str, n_options: int) -> StepResult:
    try:
        index = int(str(answer).strip())
    except ValueError:
        return StepResult(valid=False)
    if not 0 <= index < n_options:
        return StepResult(valid=False)
    if index == int(expected):
        return StepResult(valid=True, correct=True)
    return StepResult(valid=True, misconception=detect(index, wrong))


def evaluate_marks(targets: dict[str, str], marks: list[dict] | None) -> StepResult:
    """targets: {"0": "rusuk", "3": "ditanya", "5": "tidak perlu"} (kunci = indeks token).

    Benar bila semua token rusuk & ditanya diberi label yang tepat, dan tidak ada token lain yang dilabeli rusuk.
    """
    given = {str(m.get("i")): m.get("label") for m in (marks or []) if m.get("label") in MARK_LABELS}
    for idx, label in targets.items():
        if label == "rusuk" and given.get(idx) != "rusuk":
            return StepResult(valid=True, misconception="MC-RUSUK")
        if label != "rusuk" and given.get(idx) == "rusuk":
            return StepResult(valid=True, misconception="MC-RUSUK")
    for idx, label in targets.items():
        if label == "ditanya" and given.get(idx) != "ditanya":
            return StepResult(valid=True)
    return StepResult(valid=True, correct=True)


def evaluate_step(step: dict, expected: Any, wrong: list, answer: str, marks: list[dict] | None, targets: dict) -> StepResult:
    kind = step["kind"]
    if kind == "number":
        return evaluate_number(expected, wrong, answer)
    if kind == "choice":
        return evaluate_choice(expected, wrong, answer, len(step.get("options") or []))
    if kind == "mark":
        return evaluate_marks(targets, marks)
    raise ValueError(f"Jenis langkah tidak dikenal: {kind}")


def display_answer(step: dict, expected: Any) -> str:
    kind = step["kind"]
    if kind == "number":
        unit = step.get("unit")
        return f"{format_id(float(expected))} {unit}".strip() if unit else format_id(float(expected))
    if kind == "choice":
        return step["options"][int(expected)]
    return "Sudah ditandai"
