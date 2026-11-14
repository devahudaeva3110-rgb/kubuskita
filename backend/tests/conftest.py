import os

os.environ.setdefault("ENV", "test")
os.environ["SUPABASE_URL"] = ""  # selalu mode memori saat test
os.environ.setdefault("ADMIN_KEY", "admin-test")

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.repo import get_repo
from app.routers.auth import login_limiter


@pytest.fixture()
def client():
    get_repo.cache_clear()
    login_limiter.reset()
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def auth(client):
    res = client.post("/auth/login", json={"code": "8a-test"})
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['token']}"}
