from app.repo import get_repo


def test_health(client):
    assert client.get("/health").json()["status"] == "ok"


def test_login_ok_and_invalid(client):
    assert client.post("/auth/login", json={"code": "8a test"}).status_code == 200
    res = client.post("/auth/login", json={"code": "8A-XXXX"})
    assert res.status_code == 401 and res.json()["error"]["code"] == "INVALID_CODE"


def test_login_rate_limit(client):
    codes = [client.post("/auth/login", json={"code": "8A-XXXX"}).status_code for _ in range(6)]
    assert codes[-1] == 429


def test_requires_token(client):
    res = client.get("/modules")
    assert res.status_code == 401 and "error" in res.json()


def test_diagnostic(client, auth):
    items = client.get("/diagnostic", headers=auth).json()["items"]
    assert len(items) == 6 and "answer" not in items[0]
    answers = [{"id": "D1", "answer": "1.728"}, {"id": "D2", "answer": "100"}, {"id": "D3", "answer": "64"},
               {"id": "D4", "answer": "125"}, {"id": "D5", "answer": "1,4"}, {"id": "D6", "answer": "150"}]
    res = client.post("/diagnostic/submit", json={"answers": answers}, headers=auth).json()
    assert res["skills"] == {"perkalian": True, "pangkat3": True, "desimal": False, "konversi": True}
    assert res["warmups"] == ["desimal"]
    assert client.get("/me", headers=auth).json()["diagnostic_done"] is True


def solve_current(client, auth, item):
    """Jawab semua langkah dengan kunci dari server (simulasi siswa yang benar)."""
    inst = get_repo().get_instance(item["instance_id"])
    spec = inst["spec"]
    last = None
    for step in spec["steps"][inst["current_step"]:]:
        body = {"instance_id": item["instance_id"], "step": step["key"]}
        if step["kind"] == "mark":
            body["marks"] = [{"i": int(i), "label": lab} for i, lab in spec["mark_targets"].items() if lab in ("rusuk", "ditanya")]
        elif step["kind"] == "choice":
            body["answer"] = str(spec["expected"][step["key"]])
        else:
            body["answer"] = str(spec["expected"][step["key"]]).replace(".", ",")
        last = client.post("/attempts", json=body, headers=auth)
        assert last.status_code == 200, last.text
        assert last.json()["correct"], (step, last.json())
    return last.json()


def test_full_practice_set(client, auth):
    for module in ["M1", "M2", "M3", "M4", "M5", "M6"]:
        set_done = False
        guard = 0
        while not set_done:
            guard += 1
            assert guard < 10
            item = client.get(f"/items/next?module={module}", headers=auth).json()
            assert "expected" not in item and "wrong" not in item  # kunci tidak bocor
            result = solve_current(client, auth, item)
            assert result["instance_done"]
            sol = client.get(f"/items/{item['instance_id']}/solution", headers=auth)
            assert sol.status_code == 200 and sol.json()["steps"]
            set_done = result["set_done"]
        set_id = result["set_id"]
        assert client.post(f"/sets/{set_id}/effort", json={"rating": 4}, headers=auth).status_code == 200
        summary = client.get(f"/sets/{set_id}/summary", headers=auth).json()
        assert summary["clean"] == summary["total"] and summary["effort_done"]
    modules = client.get("/modules", headers=auth).json()["modules"]
    assert all(m["status"] == "done" for m in modules)


def test_wrong_answers_misconception_and_reveal(client, auth):
    item = client.get("/items/next?module=M3", headers=auth).json()
    inst = get_repo().get_instance(item["instance_id"])
    s = inst["spec"]["expected"]["s"]
    ok = client.post("/attempts", json={"instance_id": item["instance_id"], "step": "s", "answer": str(s).replace(".", ",")}, headers=auth).json()
    assert ok["correct"] and ok["next_step"] == "V"
    wrong_value = str(3 * s).replace(".", ",")
    for attempt in range(1, 4):
        res = client.post("/attempts", json={"instance_id": item["instance_id"], "step": "V", "answer": wrong_value}, headers=auth).json()
        assert res["misconception"] == "MC-S3"
        assert res["show_scene"]["scene"] == "compare_s3"
        assert res["can_retry"] is (attempt < 3)
    assert res["revealed"] and res["next_step"] == "satuan"


def test_step_order_and_invalid_number(client, auth):
    item = client.get("/items/next?module=M3", headers=auth).json()
    res = client.post("/attempts", json={"instance_id": item["instance_id"], "step": "V", "answer": "8"}, headers=auth)
    assert res.status_code == 400 and res.json()["error"]["code"] == "STEP_ORDER"
    res = client.post("/attempts", json={"instance_id": item["instance_id"], "step": "s", "answer": "1.5"}, headers=auth)
    assert res.status_code == 400 and "koma" in res.json()["error"]["message"]


def test_hints_sequential_and_recorded(client, auth):
    item = client.get("/items/next?module=M3", headers=auth).json()
    iid = item["instance_id"]
    assert client.get(f"/items/{iid}/hint?level=2", headers=auth).status_code == 400
    assert client.get(f"/items/{iid}/hint?level=1", headers=auth).json()["level"] == 1
    assert client.get(f"/items/{iid}/hint?level=2", headers=auth).status_code == 200
    assert get_repo().get_instance(iid)["max_hint"] == 2


def test_solution_locked_while_open(client, auth):
    item = client.get("/items/next?module=M1", headers=auth).json()
    assert client.get(f"/items/{item['instance_id']}/solution", headers=auth).status_code == 409


def test_other_student_cannot_access(client, auth):
    item = client.get("/items/next?module=M1", headers=auth).json()
    other = client.post("/auth/login", json={"code": "8A-DEMO"}).json()["token"]
    res = client.get(f"/items/{item['instance_id']}/hint?level=1", headers={"Authorization": f"Bearer {other}"})
    assert res.status_code == 404


def test_literacy_test(client, auth):
    test = client.get("/tests/pretest", headers=auth).json()
    assert len(test["items"]) == 4 and test["done"] is False
    answers = [{"id": it["id"], "text": "jawaban"} for it in test["items"]]
    assert client.post("/tests/pretest/submit", json={"answers": answers}, headers=auth).status_code == 200
    assert client.get("/progress", headers=auth).json()["tests"]["pretest"] is True
    assert client.get("/tests/ujian", headers=auth).status_code == 404


def test_admin_export(client, auth):
    client.get("/items/next?module=M1", headers=auth)
    assert client.get("/admin/export/item_sets.csv").status_code == 403
    res = client.get("/admin/export/item_sets.csv", headers={"X-Admin-Key": "admin-test"})
    assert res.status_code == 200 and "module_id" in res.text
