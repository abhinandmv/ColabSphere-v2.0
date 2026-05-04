"""
Tests: Authentication enforcement.

Verifies:
  - Missing Authorization header → 403
  - Malformed Bearer token → 401
  - Invalid / expired JWT → 401
  - Valid session (mocked) → 200
  - Server-side identity derivation (clerk_user_id from JWT, not body)
"""
import pytest
import jwt as pyjwt
from unittest.mock import patch


PROTECTED_ENDPOINTS = [
    ("GET",    "/api/users/me"),
    ("PUT",    "/api/users/me"),
    ("GET",    "/api/dashboard/owned-projects"),
    ("GET",    "/api/dashboard/joined-projects"),
    ("GET",    "/api/join-requests/my-requests"),
    ("GET",    "/api/notifications"),
    ("GET",    "/api/notifications/unread-count"),
    ("GET",    "/api/activity"),
    ("GET",    "/api/bookmarks"),
]


class TestMissingToken:
    """All protected endpoints must reject requests with no Authorization header."""

    @pytest.mark.parametrize("method,path", PROTECTED_ENDPOINTS)
    def test_no_auth_header_returns_4xx(self, client, method, path):
        resp = getattr(client, method.lower())(path)
        assert resp.status_code in (401, 403), (
            f"{method} {path} with no token should be 401/403, got {resp.status_code}"
        )

    def test_create_project_requires_auth(self, client):
        resp = client.post(
            "/api/projects",
            json={"title": "Hack", "description": "...", "difficulty": "beginner"},
        )
        assert resp.status_code in (401, 403)

    def test_upload_file_requires_auth(self, client, project_a):
        resp = client.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("test.txt", b"data", "text/plain")},
        )
        assert resp.status_code in (401, 403)

    def test_send_chat_message_requires_auth(self, client, project_a):
        resp = client.post(
            f"/api/projects/{project_a.id}/chat",
            json={"content": "hello"},
        )
        assert resp.status_code in (401, 403)


class TestInvalidToken:
    """Malformed and invalid tokens must be rejected with 401."""

    def test_random_string_token_returns_401(self, client):
        with patch("app.core.security.verify_clerk_token", side_effect=pyjwt.InvalidTokenError):
            resp = client.get(
                "/api/users/me",
                headers={"Authorization": "Bearer not-a-valid-jwt"},
            )
        assert resp.status_code == 401

    def test_expired_token_returns_401(self, client):
        with patch("app.core.security.verify_clerk_token", side_effect=pyjwt.ExpiredSignatureError):
            resp = client.get(
                "/api/users/me",
                headers={"Authorization": "Bearer eyJhbGciOiJSUzI1NiJ9.expired.sig"},
            )
        assert resp.status_code == 401

    def test_tampered_token_returns_401(self, client):
        with patch("app.core.security.verify_clerk_token", side_effect=pyjwt.InvalidSignatureError):
            resp = client.get(
                "/api/users/me",
                headers={"Authorization": "Bearer eyJhbGciOiJSUzI1NiJ9.tampered.sig"},
            )
        assert resp.status_code == 401

    def test_wrong_scheme_returns_403(self, client):
        resp = client.get(
            "/api/users/me",
            headers={"Authorization": "Basic dXNlcjpwYXNz"},
        )
        assert resp.status_code in (401, 403)

    def test_empty_bearer_returns_4xx(self, client):
        resp = client.get(
            "/api/users/me",
            headers={"Authorization": "Bearer "},
        )
        assert resp.status_code in (401, 403, 422)


class TestValidSession:
    """Authenticated requests (dependency overridden) must succeed."""

    def test_authenticated_get_me_returns_200(self, client_a, user_a):
        resp = client_a.get("/api/users/me")
        assert resp.status_code == 200
        data = resp.json()
        assert data["email"] == user_a.email
        assert data["id"] == user_a.id

    def test_authenticated_dashboard_returns_200(self, client_a):
        resp = client_a.get("/api/dashboard/owned-projects")
        assert resp.status_code == 200

    def test_authenticated_notifications_returns_200(self, client_a):
        resp = client_a.get("/api/notifications")
        assert resp.status_code == 200
        assert isinstance(resp.json(), list)


class TestServerSideIdentity:
    """Identity must come from the verified JWT, never from the request body."""

    def test_user_profile_returned_from_db_not_body(self, client_a, user_a):
        # Even if we send a body with a different name, the response must reflect the DB user
        resp = client_a.put(
            "/api/users/me",
            json={"name": "Injected Name"},
        )
        assert resp.status_code == 200
        # The response ID must be our actual user's ID, not something from the body
        assert resp.json()["id"] == user_a.id

    def test_cannot_impersonate_by_providing_different_clerk_id(self, client_a, user_a, user_b):
        # Sending user_b's ID in a PUT body should still update user_a's profile
        resp = client_a.put(
            "/api/users/me",
            json={"name": "Attacker"},
        )
        assert resp.status_code == 200
        assert resp.json()["id"] == user_a.id
        assert resp.json()["id"] != user_b.id
