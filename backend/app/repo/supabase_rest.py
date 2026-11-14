"""Penyimpanan di Supabase lewat REST API (PostgREST) memakai httpx.

Memakai service_role key: hanya boleh dijalankan di server. RLS di database menolak akses anon.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

import httpx


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class SupabaseRepo:
    def __init__(self, url: str, key: str, timeout: float = 15.0) -> None:
        headers = {"apikey": key, "Content-Type": "application/json"}
        # Kunci lama (service_role) berbentuk JWT "eyJ..." → juga dikirim sebagai Bearer.
        # Kunci baru "sb_secret_..." cukup lewat header apikey.
        if key.startswith("eyJ"):
            headers["Authorization"] = f"Bearer {key}"
        self.client = httpx.Client(base_url=f"{url}/rest/v1", timeout=timeout, headers=headers)

    # ---------------------------------------------------------------- util
    def _select(self, table: str, params: dict | None = None) -> list[dict]:
        res = self.client.get(f"/{table}", params={"select": "*", **(params or {})})
        res.raise_for_status()
        return res.json()

    def _one(self, table: str, **eq) -> dict | None:
        rows = self._select(table, {k: f"eq.{v}" for k, v in eq.items()} | {"limit": "1"})
        return rows[0] if rows else None

    def _insert(self, table: str, row: dict, upsert_on: str | None = None) -> dict:
        headers = {"Prefer": "return=representation"}
        params = {}
        if upsert_on:
            headers["Prefer"] += ",resolution=merge-duplicates"
            params["on_conflict"] = upsert_on
        res = self.client.post(f"/{table}", json=row, headers=headers, params=params)
        res.raise_for_status()
        data = res.json()
        return data[0] if isinstance(data, list) and data else row

    def _update(self, table: str, data: dict, **eq) -> None:
        res = self.client.patch(f"/{table}", json=data, params={k: f"eq.{v}" for k, v in eq.items()})
        res.raise_for_status()

    # ---------------------------------------------------------------- siswa
    def add_class(self, data: dict) -> dict:
        return self._insert("classes", {"id": str(uuid.uuid4()), **data})

    def add_student(self, data: dict) -> dict:
        return self._insert("students", {"id": str(uuid.uuid4()), **data})

    def _with_class(self, student: dict | None) -> dict | None:
        if student:
            cls = self._one("classes", id=student["class_id"]) or {}
            student["class_name"] = cls.get("name", "")
        return student

    def find_student_by_hash(self, code_hash: str) -> dict | None:
        return self._with_class(self._one("students", code_hash=code_hash))

    def get_student(self, student_id: str) -> dict | None:
        return self._with_class(self._one("students", id=student_id))

    def update_student(self, student_id: str, data: dict) -> None:
        self._update("students", data, id=student_id)

    # ---------------------------------------------------------------- set & soal
    def create_set(self, data: dict) -> dict:
        return self._insert("item_sets", {"id": str(uuid.uuid4()), **data})

    def get_set(self, set_id: str) -> dict | None:
        return self._one("item_sets", id=set_id)

    def update_set(self, set_id: str, data: dict) -> None:
        self._update("item_sets", data, id=set_id)

    def find_open_set(self, student_id: str, module_id: str, kind: str) -> dict | None:
        rows = self._select("item_sets", {
            "student_id": f"eq.{student_id}", "module_id": f"eq.{module_id}", "kind": f"eq.{kind}",
            "finished_at": "is.null", "order": "created_at.desc", "limit": "1",
        })
        return rows[0] if rows else None

    def list_sets(self, student_id: str) -> list[dict]:
        return self._select("item_sets", {"student_id": f"eq.{student_id}", "order": "created_at.asc"})

    def create_instance(self, data: dict) -> dict:
        return self._insert("item_instances", {"id": str(uuid.uuid4()), **data})

    def get_instance(self, instance_id: str) -> dict | None:
        return self._one("item_instances", id=instance_id)

    def update_instance(self, instance_id: str, data: dict) -> None:
        self._update("item_instances", data, id=instance_id)

    def list_instances(self, set_id: str) -> list[dict]:
        return self._select("item_instances", {"set_id": f"eq.{set_id}", "order": "position.asc"})

    # ---------------------------------------------------------------- log
    def add_attempt(self, data: dict) -> None:
        self._insert("attempts", data)

    def list_attempts(self, student_id: str, limit: int = 50) -> list[dict]:
        rows = self._select("attempts", {"student_id": f"eq.{student_id}", "order": "id.desc", "limit": str(limit)})
        return list(reversed(rows))

    def add_hint_use(self, data: dict) -> None:
        self._insert("hint_uses", data)

    def add_self_explanation(self, data: dict) -> None:
        self._insert("self_explanations", data)

    # ---------------------------------------------------------------- progres
    def save_diagnostic(self, student_id: str, skills: dict) -> None:
        self._insert("diagnostic_results", {"student_id": student_id, "skills": skills}, upsert_on="student_id")

    def get_progress(self, student_id: str) -> list[dict]:
        return self._select("module_progress", {"student_id": f"eq.{student_id}"})

    def upsert_progress(self, row: dict) -> None:
        self._insert("module_progress", {**row, "updated_at": now_iso()}, upsert_on="student_id,module_id")

    def save_effort(self, row: dict) -> None:
        self._insert("effort_ratings", row, upsert_on="set_id")

    def get_effort(self, set_id: str) -> dict | None:
        return self._one("effort_ratings", set_id=set_id)

    def save_test(self, row: dict) -> None:
        self._insert("test_answers", row, upsert_on="student_id,kind")

    def list_tests(self, student_id: str) -> list[dict]:
        return self._select("test_answers", {"student_id": f"eq.{student_id}"})

    # ---------------------------------------------------------------- ekspor
    def export_table(self, table: str) -> list[dict]:
        rows: list[dict] = []
        start = 0
        while True:
            res = self.client.get(f"/{table}", params={"select": "*"}, headers={"Range": f"{start}-{start + 999}"})
            res.raise_for_status()
            batch = res.json()
            rows.extend(batch)
            if len(batch) < 1000:
                return rows
            start += 1000
