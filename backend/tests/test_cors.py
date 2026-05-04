"""
Tests: CORS hardening.

Verifies that:
  - Allowed origins get CORS headers
  - Disallowed origins do NOT get Access-Control-Allow-Origin
  - Method restriction is enforced
  - Allowed headers are restricted (not wildcard)
"""
import pytest


ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:8080",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]

DISALLOWED_ORIGINS = [
    "https://evil.com",
    "https://colabsphere.evil.com",
    "http://notlocalhost:5173",
    "null",
]


class TestCORSAllowedOrigins:
    def test_allowed_origin_gets_acao_header(self, client):
        for origin in ALLOWED_ORIGINS:
            resp = client.options(
                "/api/projects",
                headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": "GET",
                },
            )
            acao = resp.headers.get("access-control-allow-origin", "")
            assert acao == origin or acao == "*", (
                f"Origin '{origin}' should be allowed, got ACAO='{acao}'"
            )


class TestCORSDisallowedOrigins:
    def test_disallowed_origin_rejected(self, client):
        for origin in DISALLOWED_ORIGINS:
            resp = client.options(
                "/api/projects",
                headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": "GET",
                },
            )
            acao = resp.headers.get("access-control-allow-origin", "")
            assert acao != origin, (
                f"Origin '{origin}' should NOT be allowed, but got ACAO='{acao}'"
            )

    def test_evil_origin_simple_request_acao_not_reflected(self, client):
        resp = client.get(
            "/api/projects",
            headers={"Origin": "https://evil.com"},
        )
        acao = resp.headers.get("access-control-allow-origin", "")
        assert acao != "https://evil.com"


class TestCORSMethodRestriction:
    def test_allowed_methods_not_wildcard(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET",
            },
        )
        acam = resp.headers.get("access-control-allow-methods", "")
        assert "*" not in acam, f"Methods should not be wildcard, got: {acam}"

    def test_get_is_allowed_method(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET",
            },
        )
        acam = resp.headers.get("access-control-allow-methods", "")
        assert "GET" in acam.upper()

    def test_post_is_allowed_method(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
            },
        )
        acam = resp.headers.get("access-control-allow-methods", "")
        assert "POST" in acam.upper()

    def test_delete_is_allowed_method(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "DELETE",
            },
        )
        acam = resp.headers.get("access-control-allow-methods", "")
        assert "DELETE" in acam.upper()


class TestCORSHeaderRestriction:
    def test_allowed_headers_not_wildcard(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET",
                "Access-Control-Request-Headers": "Authorization",
            },
        )
        acah = resp.headers.get("access-control-allow-headers", "")
        assert "*" not in acah, f"Headers should not be wildcard, got: {acah}"

    def test_authorization_header_is_allowed(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET",
                "Access-Control-Request-Headers": "Authorization",
            },
        )
        acah = resp.headers.get("access-control-allow-headers", "")
        assert "authorization" in acah.lower()

    def test_content_type_header_is_allowed(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "Content-Type",
            },
        )
        acah = resp.headers.get("access-control-allow-headers", "")
        assert "content-type" in acah.lower()
