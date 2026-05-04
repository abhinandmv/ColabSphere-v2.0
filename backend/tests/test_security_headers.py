"""
Tests: Security headers injected by SecurityHeadersMiddleware.

Every HTTP response — authenticated or not — must carry the full set of
hardening headers defined in middleware/security_headers.py.
"""
import pytest


REQUIRED_HEADERS = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "x-xss-protection": "0",
    "referrer-policy": "strict-origin-when-cross-origin",
    "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
}

PERMISSIONS_POLICY_DIRECTIVES = [
    "geolocation=()",
    "microphone=()",
    "camera=()",
    "payment=()",
]


# ── Helpers ────────────────────────────────────────────────────────────────────

def assert_security_headers(response):
    headers = {k.lower(): v for k, v in response.headers.items()}
    for name, expected in REQUIRED_HEADERS.items():
        assert name in headers, f"Missing header: {name}"
        assert headers[name] == expected, (
            f"Header '{name}' value mismatch: got '{headers[name]}', expected '{expected}'"
        )
    pp = headers.get("permissions-policy", "")
    for directive in PERMISSIONS_POLICY_DIRECTIVES:
        assert directive in pp, f"Permissions-Policy missing '{directive}'"


# ── Tests ──────────────────────────────────────────────────────────────────────

class TestSecurityHeadersOnPublicEndpoints:
    def test_health_check_has_security_headers(self, client):
        resp = client.get("/health")
        assert resp.status_code == 200
        assert_security_headers(resp)

    def test_public_projects_list_has_security_headers(self, client):
        resp = client.get("/api/projects")
        assert resp.status_code == 200
        assert_security_headers(resp)

    def test_404_response_has_security_headers(self, client):
        resp = client.get("/api/nonexistent-endpoint")
        assert_security_headers(resp)

    def test_options_preflight_has_security_headers(self, client):
        resp = client.options(
            "/api/projects",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET",
            },
        )
        assert_security_headers(resp)


class TestSecurityHeadersOnAuthenticatedEndpoints:
    def test_authenticated_endpoint_has_security_headers(self, client_a):
        resp = client_a.get("/api/users/me")
        assert resp.status_code == 200
        assert_security_headers(resp)

    def test_post_endpoint_has_security_headers(self, client_a):
        resp = client_a.post(
            "/api/projects",
            json={
                "title": "Test",
                "description": "Test description",
                "difficulty": "beginner",
            },
        )
        assert resp.status_code == 201
        assert_security_headers(resp)


class TestCacheControlOnApiEndpoints:
    def test_api_response_has_no_store(self, client_a):
        resp = client_a.get("/api/users/me")
        cc = resp.headers.get("cache-control", "").lower()
        assert "no-store" in cc, f"Cache-Control missing 'no-store': {cc}"

    def test_api_response_has_no_cache(self, client_a):
        resp = client_a.get("/api/users/me")
        cc = resp.headers.get("cache-control", "").lower()
        assert "no-cache" in cc or "no-store" in cc


class TestHSTSHeader:
    def test_hsts_present(self, client):
        resp = client.get("/health")
        hsts = resp.headers.get("strict-transport-security", "")
        assert "max-age=31536000" in hsts
        assert "includeSubDomains" in hsts

    def test_hsts_preload_present(self, client):
        resp = client.get("/health")
        hsts = resp.headers.get("strict-transport-security", "")
        assert "preload" in hsts


class TestClickjackingProtection:
    def test_x_frame_options_deny(self, client):
        resp = client.get("/health")
        assert resp.headers.get("x-frame-options") == "DENY"

    def test_x_frame_options_on_api(self, client_a):
        resp = client_a.get("/api/users/me")
        assert resp.headers.get("x-frame-options") == "DENY"


class TestMimeSniffingProtection:
    def test_x_content_type_options(self, client):
        resp = client.get("/health")
        assert resp.headers.get("x-content-type-options") == "nosniff"
