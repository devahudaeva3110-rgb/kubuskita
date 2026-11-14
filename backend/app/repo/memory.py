"""Penyimpanan di memori untuk mode demo dan test."""
from __future__ import annotations

import copy
import threading
import uuid
from datetime import datetime, timezone


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


class MemoryRepo:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self.tables: dict[str, dict] = {
            name: {}
            for name in (
                "classes", "students", "item_sets", "item_instances", "diagnostic_results",
                "module_progress", "effort_ratings", "test_answers",
            )
        }
        self.logs: dict[str, list] = {"attempts": [], "hint_uses": [], "self_explanations": []}

    # ---------------------------------------------------------------- util
    def _insert(self, table: str, row: dict, key: str = "id") -> dict:
        with self._lock:
            row = {"created_at": now_iso(), **row}
            row.setdefault(key, new_id())
            self.tables[table][row[key]] = row
            return copy.deepcopy(row)

    def _get(self, table: str, key: str) -> dict | None:
        row = self.tables[table].get(key)
        return copy.deepcopy(row) if row else None

    def _update(self, table: str, key: str, data: dict) -> dict:
        with self._lock:
            self.tables[table][key].update(copy.deepcopy(data))
            return copy.deepcopy(self.tables[table][key])

    def _where(self, table: str, **conds) -> list[dict]:
        return [copy.deepcopy(r) for r in self.tables[table].values() if all(r.get(k) == v for k, v in conds.items())]

    # ---------------------------------------------------------------- siswa
    def add_class(self, data: dict) -> dict:
        return self._insert("classes", data)

    def add_student(self, data: dict) -> dict:
        return self._insert("students", {"diagnostic_done": False, "last_seen_at": None, **data})

    def find_student_by_hash(self, code_hash: str) -> dict | None:
        rows = self._where("students", code_hash=code_hash)
        if not rows:
            return None
        student = rows[0]
        cls = self._get("classes", student["class_id"]) or {}
        student["class_name"] = cls.get("name", "")
        return student

    def get_student(self, student_id: str) -> dict | None:
        student = self._get("students", student_id)
        if student:
            student["class_name"] = (self._get("classes", student["class_id"]) or {}).get("name", "")
        return student

    def update_student(self, student_id: str, data: dict) -> None:
        self._update("students", student_id, data)

    # ---------------------------------------------------------------- set & soal
    def create_set(self, data: dict) -> dict:
        return self._insert("item_sets", {"finished_at": None, **data})

    def get_set(self, set_id: str) -> dict | None:
        return self._get("item_sets", set_id)

    def update_set(self, set_id: str, data: dict) -> None:
        self._update("item_sets", set_id, data)

    def find_open_set(self, student_id: str, module_id: str, kind: str) -> dict | None:
        rows = self._where("item_sets", student_id=student_id, module_id=module_id, kind=kind, finished_at=None)
        return sorted(rows, key=lambda r: r["created_at"])[-1] if rows else None

    def list_sets(self, student_id: str) -> list[dict]:
        return sorted(self._where("item_sets", student_id=student_id), key=lambda r: r["created_at"])

    def create_instance(self, data: dict) -> dict:
        return self._insert("item_instances", data)

    def get_instance(self, instance_id: str) -> dict | None:
        return self._get("item_instances", instance_id)

    def update_instance(self, instance_id: str, data: dict) -> None:
        self._update("item_instances", instance_id, data)

    def list_instances(self, set_id: str) -> list[dict]:
        return sorted(self._where("item_instances", set_id=set_id), key=lambda r: r["position"])

    # ---------------------------------------------------------------- log
    def add_attempt(self, data: dict) -> None:
        with self._lock:
            self.logs["attempts"].append({"id": len(self.logs["attempts"]) + 1, "created_at": now_iso(), **data})

    def list_attempts(self, student_id: str, limit: int = 50) -> list[dict]:
        rows = [a for a in self.logs["attempts"] if a["student_id"] == student_id]
        return copy.deepcopy(rows[-limit:])

    def add_hint_use(self, data: dict) -> None:
        with self._lock:
            self.logs["hint_uses"].append({"created_at": now_iso(), **data})

    def add_self_explanation(self, data: dict) -> None:
        with self._lock:
            self.logs["self_explanations"].append({"created_at": now_iso(), **data})

    # ---------------------------------------------------------------- progres
    def save_diagnostic(self, student_id: str, skills: dict) -> None:
        self._insert("diagnostic_results", {"student_id": student_id, "skills": skills}, key="student_id")

    def get_progress(self, student_id: str) -> list[dict]:
        return self._where("module_progress", student_id=student_id)

    def upsert_progress(self, row: dict) -> None:
        key = f"{row['student_id']}:{row['module_id']}"
        with self._lock:
            current = self.tables["module_progress"].get(key, {})
            self.tables["module_progress"][key] = {**current, **copy.deepcopy(row), "updated_at": now_iso()}

    def save_effort(self, row: dict) -> None:
        self._insert("effort_ratings", row, key="set_id")

    def get_effort(self, set_id: str) -> dict | None:
        return self._get("effort_ratings", set_id)

    def save_test(self, row: dict) -> None:
        self._insert("test_answers", {**row, "id": f"{row['student_id']}:{row['kind']}"})

    def list_tests(self, student_id: str) -> list[dict]:
        return self._where("test_answers", student_id=student_id)

    # ---------------------------------------------------------------- ekspor
    def export_table(self, table: str) -> list[dict]:
        if table in self.logs:
            return copy.deepcopy(self.logs[table])
        return [copy.deepcopy(r) for r in self.tables[table].values()]
