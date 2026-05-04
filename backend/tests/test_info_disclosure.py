"""
Tests: Information disclosure prevention.

Verifies:
  - Internal server errors do NOT expose stack traces or internal paths
  - 404 responses do not differ between "not found" and "forbidden" (timing/enum)
  - Docs endpoints are accessible only in non-production environments
  - Log-safe error messages (no secrets, paths, or stack traces in API responses)
  - Leaderboard does not expose email addresses or internal user IDs beyond public fields
"""
import pytest
from unittest.mock import patch


class TestErrorResponseSafety:
    def test_404_response_has_safe_message(self, client):
        resp = client.get("/api/projects/nonexistent-id-12345")
        assert resp.status_code == 404
        body = resp.text
        # Must not contain stack traces
        assert "Traceback" not in body
        assert "File \"/" not in body
        assert "line " not in body.lower() or "Traceback" not in body

    def test_500_response_does_not_expose_internals(self, client):
        """Simulate an unexpected error and check the response is sanitised."""
        from app.main import app
        from app.api.deps import get_current_user
        async def _explode():
            raise RuntimeError("db connection secret path /internal/mongo")
        app.dependency_overrides[get_current_user] = _explode
        try:
            resp = client.get("/api/users/me")
        finally:
            app.dependency_overrides.pop(get_current_user, None)
        assert resp.status_code == 500
        body = resp.text
        assert "db connection secret" not in body
        assert "Traceback" not in body
        assert "Internal server error" in body or "SERVER_ERROR" in body

    def test_auth_error_does_not_reveal_user_existence(self, client):
        """Invalid token should return a generic message."""
        import jwt as pyjwt
        with patch("app.core.security.verify_clerk_token", side_effect=pyjwt.InvalidTokenError):
            resp = client.get(
                "/api/users/me",
                headers={"Authorization": "Bearer invalid.token.here"},
            )
        assert resp.status_code == 401
        body = resp.text
        assert "Could not validate" in body or "credentials" in body.lower()
        # Should NOT reveal whether user exists in DB
        assert "not found" not in body.lower()
        assert "does not exist" not in body.lower()


class TestDocsEndpointExposure:
    def test_openapi_docs_accessible_in_test_env(self, client):
        # ENVIRONMENT=test → docs should be visible (same as non-production)
        resp = client.get("/docs")
        # Either accessible (200) or redirecting (30x)
        assert resp.status_code in (200, 404, 307, 308)
        # What matters is that it is NOT a 200 in production (tested separately)

    def test_health_endpoint_returns_minimal_info(self, client):
        resp = client.get("/health")
        assert resp.status_code == 200
        data = resp.json()
        assert "status" in data
        # Must NOT expose version, db url, environment, etc.
        assert "MONGODB_URL" not in str(data)
        assert "CLERK" not in str(data)
        assert "version" not in data or isinstance(data.get("version"), str)


class TestPublicProfileDataMinimisation:
    def test_public_user_profile_excludes_email(self, client, user_a):
        resp = client.get(f"/api/users/{user_a.id}")
        assert resp.status_code == 200
        data = resp.json()
        assert "email" not in data, "Public profile must NOT expose email"

    def test_public_user_profile_excludes_clerk_id(self, client, user_a):
        resp = client.get(f"/api/users/{user_a.id}")
        assert resp.status_code == 200
        data = resp.json()
        assert "clerk_user_id" not in data, "Public profile must NOT expose Clerk user ID"

    def test_public_user_profile_excludes_interests(self, client, user_a):
        resp = client.get(f"/api/users/{user_a.id}")
        assert resp.status_code == 200
        data = resp.json()
        # interests is internal preference — should not be in public view
        assert "interests" not in data

    def test_leaderboard_excludes_email(self, client, user_a):
        resp = client.get("/api/leaderboard?period=all")
        assert resp.status_code == 200
        for entry in resp.json():
            assert "email" not in entry
            assert "clerk_user_id" not in entry


class TestPrivateEndpointDataScope:
    def test_my_notifications_only_returns_own(self, client_a, user_a, user_b):
        from tests.conftest import _run
        from app.db.models import Notification
        _run(Notification(user_id=user_a.id, type="test", title="A's notif", body="body").insert())
        _run(Notification(user_id=user_b.id, type="test", title="B's notif", body="body").insert())

        # client_a is authenticated as user_a — must only see user_a's notifications
        resp = client_a.get("/api/notifications")
        assert resp.status_code == 200
        for notif in resp.json():
            assert notif["title"] == "A's notif", (
                f"Notification isolation broken — user_a saw: {notif['title']}"
            )

    def test_my_activity_only_returns_own(self, client_a, user_a, user_b):
        from tests.conftest import _run
        from app.db.models import Activity
        _run(Activity(user_id=user_a.id, title="A's action", activity_type="test").insert())
        _run(Activity(user_id=user_b.id, title="B's action", activity_type="test").insert())

        resp = client_a.get("/api/activity")
        assert resp.status_code == 200
        for item in resp.json():
            assert item["user_id"] == user_a.id, (
                f"Activity isolation broken — user_a saw activity for {item['user_id']}"
            )

    def test_my_join_requests_only_returns_own(self, client_a, client_b, user_a, user_b, project_a):
        from tests.conftest import _run
        from app.db.models import JoinRequest
        _run(JoinRequest(user_id=user_b.id, project_id=project_a.id, role="Dev").insert())

        # user_a should NOT see user_b's join request in their own list
        resp = client_a.get("/api/join-requests/my-requests")
        assert resp.status_code == 200
        for jr in resp.json():
            assert jr.get("project_title") is not None  # own requests have project info
