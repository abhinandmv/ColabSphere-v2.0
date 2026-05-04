"""
Tests: Search input security — ReDoS prevention and injection hardening.

Verifies:
  - Regex metacharacters in search query do not crash the server (ReDoS)
  - Special characters are treated as literals, not operators
  - MongoDB operator injection via search param is blocked
  - Endpoint returns 200 with safe results, never 500
"""
import pytest


REDOS_PAYLOADS = [
    "a" * 50 + "X",                       # repetition stress
    "(a+)+b",                              # catastrophic backtracking pattern
    "([a-zA-Z]+)*",                        # nested quantifiers
    "a{1,100}{1,100}",                     # bounded repetition attack
    "(a|aa)+c",                            # alternation catastrophe
    ".*.*.*.*.*.*.*",                      # greedy star stacking
]

REGEX_METACHAR_PAYLOADS = [
    "test.",                               # dot matches anything
    "test*",                               # star quantifier
    "test+",                               # plus quantifier
    "test?",                               # question quantifier
    "test[abc]",                           # character class
    "test^",                               # anchor
    "test$",                               # end anchor
    "test\\d",                             # escape sequence
    "test|other",                          # alternation
    "test(group)",                         # grouping
    "test{3,10}",                          # repetition quantifier
]

NOSQL_INJECTION_PAYLOADS = [
    '{"$gt": ""}',
    '{"$where": "this.password"}',
    '{"$regex": ".*"}',
    "); DROP DATABASE colabsphere; --",
    '{"$or": [{"a":1},{"b":1}]}',
]


class TestReDoSPrevention:
    @pytest.mark.parametrize("payload", REDOS_PAYLOADS)
    def test_redos_payload_returns_200_not_500(self, client, payload):
        resp = client.get(f"/api/projects?search={payload}")
        # Should succeed (200) or be rejected by length limit (422), never 500
        assert resp.status_code in (200, 422), (
            f"ReDoS payload caused unexpected status {resp.status_code}: {payload!r}"
        )

    def test_long_search_query_blocked(self, client):
        resp = client.get(f"/api/projects?search={'A' * 201}")
        assert resp.status_code == 422


class TestRegexMetacharacterHandling:
    @pytest.mark.parametrize("payload", REGEX_METACHAR_PAYLOADS)
    def test_metachar_search_does_not_crash_server(self, client, payload):
        resp = client.get(f"/api/projects?search={payload}")
        assert resp.status_code in (200, 422), (
            f"Metachar payload caused {resp.status_code}: {payload!r}"
        )

    def test_dot_search_returns_projects_not_error(self, client):
        resp = client.get("/api/projects?search=.")
        assert resp.status_code == 200
        assert "projects" in resp.json()

    def test_parentheses_in_search_do_not_cause_500(self, client):
        resp = client.get("/api/projects?search=(test)")
        assert resp.status_code == 200

    def test_backslash_search_does_not_cause_500(self, client):
        resp = client.get("/api/projects?search=\\test")
        assert resp.status_code == 200


class TestNoSQLInjectionPrevention:
    @pytest.mark.parametrize("payload", NOSQL_INJECTION_PAYLOADS)
    def test_nosql_injection_payload_returns_200_not_500(self, client, payload):
        import urllib.parse
        encoded = urllib.parse.quote(payload)
        resp = client.get(f"/api/projects?search={encoded}")
        assert resp.status_code in (200, 422), (
            f"NoSQL injection caused status {resp.status_code}: {payload!r}"
        )


class TestSearchResultIntegrity:
    def test_exact_title_search_returns_correct_project(self, client, project_a):
        resp = client.get("/api/projects?search=Alpha+Project")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] >= 1
        titles = [p["title"] for p in data["projects"]]
        assert "Alpha Project" in titles

    def test_regex_metachar_does_not_return_unrelated_projects(self, client, project_a):
        # A dot "." in regex matches everything — but with re.escape it should match literal "."
        resp = client.get("/api/projects?search=.")
        assert resp.status_code == 200
        # Should not return project with "Alpha Project" title (no literal dot)
        data = resp.json()
        for p in data["projects"]:
            assert "." in p["title"] or "." in p["description"], (
                "Literal dot search should only match titles/descriptions containing '.'"
            )
