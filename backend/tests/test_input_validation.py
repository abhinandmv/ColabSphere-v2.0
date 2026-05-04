"""
Tests: Input validation on all request schemas.

Verifies:
  - Required fields are enforced
  - Max/min length limits on text fields
  - Enum patterns on difficulty / status
  - Custom link structure validation
  - URL field validation (must be http/https)
  - Message length limits
  - Pagination limits
"""
import pytest


class TestProjectCreateValidation:
    def test_missing_title_returns_422(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"description": "desc", "difficulty": "beginner"},
        )
        assert resp.status_code == 422

    def test_empty_title_returns_422(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"title": "", "description": "desc", "difficulty": "beginner"},
        )
        assert resp.status_code == 422

    def test_title_over_200_chars_returns_422(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"title": "A" * 201, "description": "desc", "difficulty": "beginner"},
        )
        assert resp.status_code == 422

    def test_description_over_5000_chars_returns_422(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"title": "Test", "description": "D" * 5001, "difficulty": "beginner"},
        )
        assert resp.status_code == 422

    def test_invalid_difficulty_returns_422(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"title": "Test", "description": "desc", "difficulty": "expert"},
        )
        assert resp.status_code == 422

    def test_valid_difficulty_values_accepted(self, client_a):
        for difficulty in ("beginner", "intermediate", "advanced"):
            resp = client_a.post(
                "/api/projects",
                json={"title": "Test", "description": "Valid project", "difficulty": difficulty},
            )
            assert resp.status_code == 201, f"difficulty='{difficulty}' should be accepted"

    def test_max_team_size_too_large_returns_422(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"title": "Test", "description": "desc", "difficulty": "beginner", "max_team_size": 100},
        )
        assert resp.status_code == 422

    def test_max_team_size_too_small_returns_422(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"title": "Test", "description": "desc", "difficulty": "beginner", "max_team_size": 1},
        )
        assert resp.status_code == 422

    def test_valid_project_created_successfully(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={"title": "My Project", "description": "A great project", "difficulty": "beginner"},
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["title"] == "My Project"


class TestCustomLinkValidation:
    def test_custom_link_requires_label_and_url(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={
                "title": "Test",
                "description": "desc",
                "difficulty": "beginner",
                "custom_links": [{"label": "Only Label"}],  # missing url
            },
        )
        assert resp.status_code == 422

    def test_custom_link_url_must_be_http(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={
                "title": "Test",
                "description": "desc",
                "difficulty": "beginner",
                "custom_links": [{"label": "Malicious", "url": "javascript:alert(1)"}],
            },
        )
        assert resp.status_code == 422

    def test_custom_link_url_ftp_rejected(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={
                "title": "Test",
                "description": "desc",
                "difficulty": "beginner",
                "custom_links": [{"label": "FTP", "url": "ftp://example.com"}],
            },
        )
        assert resp.status_code == 422

    def test_valid_custom_link_accepted(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={
                "title": "Test",
                "description": "desc",
                "difficulty": "beginner",
                "custom_links": [{"label": "Docs", "url": "https://docs.example.com"}],
            },
        )
        assert resp.status_code == 201

    def test_too_many_custom_links_rejected(self, client_a):
        links = [{"label": f"Link{i}", "url": "https://example.com"} for i in range(11)]
        resp = client_a.post(
            "/api/projects",
            json={
                "title": "Test",
                "description": "desc",
                "difficulty": "beginner",
                "custom_links": links,
            },
        )
        assert resp.status_code == 422


class TestProjectUpdateValidation:
    def test_invalid_status_in_update_returns_422(self, client_a, project_a):
        resp = client_a.put(
            f"/api/projects/{project_a.id}",
            json={"status": "deleted"},
        )
        assert resp.status_code == 422

    def test_invalid_difficulty_in_update_returns_422(self, client_a, project_a):
        resp = client_a.put(
            f"/api/projects/{project_a.id}",
            json={"difficulty": "god-mode"},
        )
        assert resp.status_code == 422

    def test_valid_status_closed_accepted(self, client_a, project_a):
        resp = client_a.put(
            f"/api/projects/{project_a.id}",
            json={"status": "closed"},
        )
        assert resp.status_code == 200


class TestUserUpdateValidation:
    def test_name_too_long_returns_422(self, client_a):
        resp = client_a.put("/api/users/me", json={"name": "A" * 101})
        assert resp.status_code == 422

    def test_bio_too_long_returns_422(self, client_a):
        resp = client_a.put("/api/users/me", json={"bio": "B" * 1001})
        assert resp.status_code == 422

    def test_invalid_github_url_returns_422(self, client_a):
        resp = client_a.put("/api/users/me", json={"github": "not-a-url"})
        assert resp.status_code == 422

    def test_invalid_linkedin_url_returns_422(self, client_a):
        resp = client_a.put("/api/users/me", json={"linkedin": "javascript:void(0)"})
        assert resp.status_code == 422

    def test_valid_github_url_accepted(self, client_a):
        resp = client_a.put("/api/users/me", json={"github": "https://github.com/user"})
        assert resp.status_code == 200

    def test_empty_name_returns_422(self, client_a):
        resp = client_a.put("/api/users/me", json={"name": ""})
        assert resp.status_code == 422


class TestChatMessageValidation:
    def test_empty_message_returns_422(self, client_a, project_a):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/chat",
            json={"content": ""},
        )
        assert resp.status_code == 422

    def test_message_over_4000_chars_returns_422(self, client_a, project_a):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/chat",
            json={"content": "X" * 4001},
        )
        assert resp.status_code == 422

    def test_message_at_limit_accepted(self, client_a, project_a):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/chat",
            json={"content": "X" * 4000},
        )
        assert resp.status_code == 200


class TestJoinRequestValidation:
    def test_empty_role_returns_422(self, client_b, project_a):
        resp = client_b.post(
            f"/api/projects/{project_a.id}/join-requests",
            json={"role": "", "message": "please let me in"},
        )
        assert resp.status_code == 422

    def test_role_too_long_returns_422(self, client_b, project_a):
        resp = client_b.post(
            f"/api/projects/{project_a.id}/join-requests",
            json={"role": "R" * 101, "message": ""},
        )
        assert resp.status_code == 422

    def test_message_too_long_returns_422(self, client_b, project_a):
        resp = client_b.post(
            f"/api/projects/{project_a.id}/join-requests",
            json={"role": "Dev", "message": "M" * 1001},
        )
        assert resp.status_code == 422


class TestNotificationPaginationValidation:
    def test_limit_zero_returns_422(self, client_a):
        resp = client_a.get("/api/notifications?limit=0")
        assert resp.status_code == 422

    def test_limit_over_100_returns_422(self, client_a):
        resp = client_a.get("/api/notifications?limit=9999")
        assert resp.status_code == 422

    def test_limit_50_accepted(self, client_a):
        resp = client_a.get("/api/notifications?limit=50")
        assert resp.status_code == 200

    def test_limit_100_accepted(self, client_a):
        resp = client_a.get("/api/notifications?limit=100")
        assert resp.status_code == 200


class TestSearchParameterValidation:
    def test_search_over_200_chars_rejected(self, client):
        resp = client.get(f"/api/projects?search={'A' * 201}")
        assert resp.status_code == 422

    def test_invalid_difficulty_filter_rejected(self, client):
        resp = client.get("/api/projects?difficulty=hacker")
        assert resp.status_code == 422

    def test_invalid_status_filter_rejected(self, client):
        resp = client.get("/api/projects?status=deleted")
        assert resp.status_code == 422

    def test_page_limit_capped(self, client):
        # limit is capped at 50 in the hardened version
        resp = client.get("/api/projects?limit=200")
        assert resp.status_code == 422
