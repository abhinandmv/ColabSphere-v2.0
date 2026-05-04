"""
Shared fixtures for security test suite.

Strategy:
  - mongomock_motor replaces real MongoDB
  - One persistent asyncio event loop is reused for ALL coroutines (fixtures + TestClient portal)
  - init_db / close_db patched to no-ops so the lifespan doesn't hit real Mongo
  - get_current_user overridden via app.dependency_overrides per test
  - verify_clerk_token mocked where raw JWT behaviour is tested
"""
import asyncio
import os
import uuid
from pathlib import Path
from unittest.mock import patch

# Must be set BEFORE any app module is imported so rate-limiting is off
os.environ["ENVIRONMENT"] = "test"
os.environ.setdefault("MONGODB_URL", "mongodb://localhost:27017")
os.environ.setdefault("CLERK_JWKS_URL", "https://test.clerk.accounts.dev/.well-known/jwks.json")
os.environ.setdefault("CLERK_PUBLISHABLE_KEY", "pk_test_mock")

import mongomock_motor
from beanie import init_beanie
import pytest
from fastapi.testclient import TestClient

from app.db.models import (
    User, Project, TeamMember, JoinRequest, ChatMessage,
    ProjectBookmark, Activity, Notification, XPEvent, ProjectFile,
)

DOCUMENT_MODELS = [
    User, Project, TeamMember, JoinRequest, ChatMessage,
    ProjectBookmark, Activity, Notification, XPEvent, ProjectFile,
]

# ── Single persistent event loop ───────────────────────────────────────────────
# All fixture coroutines and the TestClient portal share this loop so that
# data inserted by fixtures is visible inside request handlers.
_loop = asyncio.new_event_loop()
asyncio.set_event_loop(_loop)


def _run(coro):
    """Run a coroutine on the shared test loop (sync → async bridge)."""
    return _loop.run_until_complete(coro)


# Initialise Beanie once on the shared loop
_mongo_client = mongomock_motor.AsyncMongoMockClient()
_run(init_beanie(database=_mongo_client["testdb"], document_models=DOCUMENT_MODELS))

# Import app AFTER env vars are set and Beanie is ready
from app.main import app
from app.api.deps import get_current_user


# ── Async noop used to patch DB lifecycle in lifespan ─────────────────────────
async def _noop(*a, **kw):
    pass


# ── Wipe every collection after each test ─────────────────────────────────────
@pytest.fixture(autouse=True)
def reset_collections():
    yield
    async def _clean():
        for model in DOCUMENT_MODELS:
            await model.find_all().delete()
    _run(_clean())


# ── Base TestClient ────────────────────────────────────────────────────────────
@pytest.fixture
def client():
    with patch("app.main.init_db", side_effect=_noop), \
         patch("app.main.close_db", side_effect=_noop):
        # anyio_backend=asyncio ensures the portal reuses our event loop
        with TestClient(app, raise_server_exceptions=False) as c:
            yield c


# ── Test users ─────────────────────────────────────────────────────────────────
@pytest.fixture
def user_a():
    u = User(clerk_user_id="clerk_a", email="alice@test.com", name="Alice")
    _run(u.insert())
    return u


@pytest.fixture
def user_b():
    u = User(clerk_user_id="clerk_b", email="bob@test.com", name="Bob")
    _run(u.insert())
    return u


# ── Authenticated clients ──────────────────────────────────────────────────────
@pytest.fixture
def client_a(client, user_a):
    """TestClient authenticated as user_a."""
    async def _auth():
        return user_a
    app.dependency_overrides[get_current_user] = _auth
    yield client
    app.dependency_overrides.pop(get_current_user, None)


@pytest.fixture
def client_b(client, user_b):
    """TestClient authenticated as user_b."""
    async def _auth():
        return user_b
    app.dependency_overrides[get_current_user] = _auth
    yield client
    app.dependency_overrides.pop(get_current_user, None)


# ── Project owned by user_a ────────────────────────────────────────────────────
@pytest.fixture
def project_a(user_a):
    p = Project(
        owner_id=user_a.id,
        title="Alpha Project",
        description="Security testing project",
        difficulty="beginner",
    )
    _run(p.insert())
    _run(TeamMember(user_id=user_a.id, project_id=p.id, role="Owner").insert())
    return p


# ── Temp upload dir (patches UPLOAD_DIR in files.py) ──────────────────────────
@pytest.fixture
def tmp_upload_dir(tmp_path, monkeypatch):
    import app.api.routes.files as files_module
    monkeypatch.setattr(files_module, "UPLOAD_DIR", tmp_path)
    return tmp_path
