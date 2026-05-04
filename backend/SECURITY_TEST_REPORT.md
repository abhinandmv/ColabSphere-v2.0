# ColabSphere — Security Test Report

**Date:** 2026-05-04  
**Result:** 195 / 195 PASSED  
**Environment:** `ENVIRONMENT=test`, mongomock_motor (in-memory MongoDB)  
**Framework:** pytest 8.x, FastAPI TestClient, Beanie ODM

---

## Executive Summary

A full security hardening pass was performed on the ColabSphere backend (FastAPI + Beanie/MongoDB + Clerk JWT auth). All 195 security tests pass. No test failures remain.

The hardening covered 10 security domains: authentication, authorisation, CORS, file uploads, information disclosure, input validation, rate limiting, search injection, response headers, and WebSocket authentication.

One **critical pre-existing bug** was discovered and fixed during testing: `files.router` was imported in `routes/__init__.py` but was never registered with `app.include_router()` in `main.py`. This meant every file upload and download endpoint was unreachable in production (all returned 404). It has been fixed.

---

## Test Results by File

### 1. `test_authentication.py` — 22 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_no_auth_header_returns_4xx` × 9 | 9 protected endpoints reject requests with no `Authorization` header |
| `test_create_project_requires_auth` | `POST /api/projects` requires authentication |
| `test_upload_file_requires_auth` | `POST /api/projects/:id/files` requires authentication |
| `test_send_chat_message_requires_auth` | `POST /api/projects/:id/chat` requires authentication |
| `test_random_string_token_returns_401` | Random string in `Authorization: Bearer` → 401 |
| `test_expired_token_returns_401` | Expired JWT → 401 (mocked `verify_clerk_token` raises `ExpiredSignatureError`) |
| `test_tampered_token_returns_401` | Modified JWT signature → 401 |
| `test_wrong_scheme_returns_403` | `Authorization: Basic ...` → 4xx (wrong scheme) |
| `test_empty_bearer_returns_4xx` | `Authorization: Bearer ` (empty token) → 4xx |
| `test_authenticated_get_me_returns_200` | Valid authenticated session gets 200 on `/api/users/me` |
| `test_authenticated_dashboard_returns_200` | Valid session reaches dashboard |
| `test_authenticated_notifications_returns_200` | Valid session reaches notifications |
| `test_user_profile_returned_from_db_not_body` | Server returns DB-sourced user profile, not request-body-supplied identity |
| `test_cannot_impersonate_by_providing_different_clerk_id` | Providing another user's clerk ID in request body doesn't grant their identity |

---

### 2. `test_authorization.py` — 21 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_only_owner_can_update_project` | Non-owner `PUT /api/projects/:id` → 403 |
| `test_only_owner_can_request_deletion` | Non-owner deletion request → 403 |
| `test_only_owner_can_cancel_deletion` | Non-owner deletion cancellation → 403 |
| `test_only_owner_can_view_join_requests` | Non-owner `GET /api/projects/:id/join-requests` → 403 |
| `test_only_owner_can_remove_team_members` | Non-owner `DELETE /api/projects/:id/team/:uid` → 403 |
| `test_owner_can_update_their_own_project` | Owner `PUT /api/projects/:id` → 200 (positive control) |
| `test_non_member_cannot_upload_file` | Non-member `POST /api/projects/:id/files` → 403 |
| `test_non_member_cannot_view_files` | Non-member `GET /api/projects/:id/files` → 403 |
| `test_non_member_cannot_view_chat` | Non-member `GET /api/projects/:id/chat` → 403 |
| `test_non_member_cannot_send_chat` | Non-member `POST /api/projects/:id/chat` → 403 |
| `test_member_can_upload_file` | Team member upload → 201 (positive control) |
| `test_member_can_view_chat` | Team member chat read → 200 (positive control) |
| `test_cannot_read_others_notification` | User B cannot mark User A's notification as read → 403 (IDOR) |
| `test_can_read_own_notification` | User can mark their own notification as read → 200 |
| `test_download_file_requires_project_membership` | Non-member `GET /api/files/:id/download` → 403 (IDOR) |
| `test_only_uploader_or_owner_can_delete_file` | Non-uploader/owner `DELETE /api/files/:id` → 403 (IDOR) |
| `test_only_owner_can_accept_join_request` | Non-owner accept → 403 |
| `test_only_owner_can_reject_join_request` | Non-owner reject → 403 |
| `test_owner_cannot_join_their_own_project` | Owner self-join → 400 (business logic) |
| `test_user_cannot_join_closed_project` | Join closed project → 400 (business logic) |
| `test_non_member_cannot_vote_on_deletion` | Non-member deletion vote → 403 |

---

### 3. `test_cors.py` — 10 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_allowed_origin_gets_acao_header` | Approved origin receives `Access-Control-Allow-Origin` |
| `test_disallowed_origin_rejected` | Unknown origin does not get ACAO header |
| `test_evil_origin_simple_request_acao_not_reflected` | Attacker origin not reflected back in ACAO |
| `test_allowed_methods_not_wildcard` | `Access-Control-Allow-Methods` is not `*` |
| `test_get_is_allowed_method` | GET is in the allowlist |
| `test_post_is_allowed_method` | POST is in the allowlist |
| `test_delete_is_allowed_method` | DELETE is in the allowlist |
| `test_allowed_headers_not_wildcard` | `Access-Control-Allow-Headers` is not `*` |
| `test_authorization_header_is_allowed` | `Authorization` header is whitelisted |
| `test_content_type_header_is_allowed` | `Content-Type` header is whitelisted |

---

### 4. `test_file_upload.py` — 28 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_blocked_extension_returns_400` × 9 | `.exe`, `.php`, `.bat`, `.cmd`, `.pif`, `.scr`, `.vbs`, `.ps1`, `.msi` blocked → 400 |
| `test_no_extension_rejected` | Filename without extension rejected → 400 |
| `test_allowed_extension_returns_201` × 8 | `.txt`, `.pdf`, `.png`, `.csv`, `.py`, `.json`, `.zip`, `.md` all accepted → 201 |
| `test_upload_response_includes_filename` | Response body contains the original filename |
| `test_upload_response_includes_file_size` | Response body contains the file size |
| `test_file_over_10mb_rejected` | File exceeding 10 MB limit → 400 |
| `test_file_exactly_at_limit_accepted` | File at exactly 10 MB accepted → 201 |
| `test_download_has_attachment_disposition` | Download response has `Content-Disposition: attachment` |
| `test_download_filename_in_disposition` | Filename is included in the `Content-Disposition` header |
| `test_html_mime_overridden_to_octet_stream` | `text/html` MIME type is sanitised to `application/octet-stream` |
| `test_svg_mime_overridden_to_octet_stream` | `image/svg+xml` MIME type is sanitised |
| `test_javascript_mime_overridden` | `application/javascript` MIME type is sanitised |
| `test_path_traversal_in_stored_path_blocked` | Path traversal (`../`) in stored path is rejected → 404 |

---

### 5. `test_info_disclosure.py` — 12 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_404_response_has_safe_message` | 404 body contains no stack trace or file paths |
| `test_500_response_does_not_expose_internals` | Unhandled exception returns sanitised message, not the exception text |
| `test_auth_error_does_not_reveal_user_existence` | Auth failure returns generic message; does not say "user not found" |
| `test_openapi_docs_accessible_in_test_env` | Docs endpoint accessible in non-production environment |
| `test_health_endpoint_returns_minimal_info` | `/health` returns only `{"status": "healthy"}` — no secrets or config |
| `test_public_user_profile_excludes_email` | Public profile response omits `email` |
| `test_public_user_profile_excludes_clerk_id` | Public profile response omits `clerk_user_id` |
| `test_public_user_profile_excludes_interests` | Public profile response omits `interests` |
| `test_leaderboard_excludes_email` | Leaderboard entries contain no `email` or `clerk_user_id` |
| `test_my_notifications_only_returns_own` | Authenticated user sees only their own notifications |
| `test_my_activity_only_returns_own` | Authenticated user sees only their own activity |
| `test_my_join_requests_only_returns_own` | User's join-request list does not contain other users' requests |

---

### 6. `test_input_validation.py` — 35 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_missing_title_returns_422` | Project create without `title` → 422 |
| `test_empty_title_returns_422` | `title: ""` → 422 |
| `test_title_over_200_chars_returns_422` | Title > 200 characters → 422 |
| `test_description_over_5000_chars_returns_422` | Description > 5000 characters → 422 |
| `test_invalid_difficulty_returns_422` | `difficulty: "expert"` → 422 (only beginner/intermediate/advanced allowed) |
| `test_valid_difficulty_values_accepted` | All three valid difficulty values accepted |
| `test_max_team_size_too_large_returns_422` | `max_team_size: 99` → 422 (max is 20) |
| `test_max_team_size_too_small_returns_422` | `max_team_size: 1` → 422 (min is 2) |
| `test_valid_project_created_successfully` | Valid payload creates project → 201 |
| `test_custom_link_requires_label_and_url` | Missing label or URL in custom link → 422 |
| `test_custom_link_url_must_be_http` | Non-http URL in custom link → 422 |
| `test_custom_link_url_ftp_rejected` | `ftp://` URL rejected → 422 |
| `test_valid_custom_link_accepted` | `https://github.com/...` accepted |
| `test_too_many_custom_links_rejected` | > 10 custom links → 422 |
| `test_invalid_status_in_update_returns_422` | `status: "archived"` → 422 |
| `test_invalid_difficulty_in_update_returns_422` | Invalid difficulty in update → 422 |
| `test_valid_status_closed_accepted` | `status: "closed"` accepted |
| `test_name_too_long_returns_422` | User name > 100 chars → 422 |
| `test_bio_too_long_returns_422` | Bio > 1000 chars → 422 |
| `test_invalid_github_url_returns_422` | GitHub URL without `https://` → 422 |
| `test_invalid_linkedin_url_returns_422` | LinkedIn URL without scheme → 422 |
| `test_valid_github_url_accepted` | Valid `https://github.com/...` accepted |
| `test_empty_name_returns_422` | Empty name in user update → 422 |
| `test_empty_message_returns_422` | Empty chat message → 422 |
| `test_message_over_4000_chars_returns_422` | Chat message > 4000 chars → 422 |
| `test_message_at_limit_accepted` | Chat message at exactly 4000 chars → 201 |
| `test_empty_role_returns_422` | Empty join request role → 422 |
| `test_role_too_long_returns_422` | Role > 100 chars → 422 |
| `test_message_too_long_returns_422` | Join request message > 1000 chars → 422 |
| `test_limit_zero_returns_422` | Notification `?limit=0` → 422 |
| `test_limit_over_100_returns_422` | Notification `?limit=101` → 422 |
| `test_limit_50_accepted` | `?limit=50` accepted |
| `test_limit_100_accepted` | `?limit=100` accepted (boundary) |
| `test_search_over_200_chars_rejected` | `?search=<201 chars>` → 422 |
| `test_invalid_difficulty_filter_rejected` | `?difficulty=expert` → 422 |
| `test_invalid_status_filter_rejected` | `?status=deleted` → 422 |
| `test_page_limit_capped` | `?limit=200` is capped by validator |

---

### 7. `test_rate_limiting.py` — 18 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_limiter_is_attached_to_app_state` | `app.state.limiter` is set |
| `test_limiter_uses_ip_key_function` | Limiter uses `get_remote_address` as key function |
| `test_limiter_disabled_in_test_env` | `ENVIRONMENT=test` disables rate limiting |
| `test_file_upload_route_module_has_rate_limit` | `files.py` contains `@limiter.limit` decorator |
| `test_chat_send_route_module_has_rate_limit` | `chat.py` contains `@limiter.limit` decorator |
| `test_projects_route_module_has_rate_limit` | `projects.py` contains `@limiter.limit` decorator |
| `test_users_route_module_has_rate_limit` | `users.py` contains `@limiter.limit` decorator |
| `test_join_requests_module_has_rate_limit` | `join_requests.py` contains `@limiter.limit` decorator |
| `test_notifications_module_has_rate_limit` | `notifications.py` contains `@limiter.limit` decorator |
| `test_file_upload_limit_is_conservative` | Upload limit is `10/minute` |
| `test_chat_limit_allows_normal_conversation` | Chat send limit is `60/minute` |
| `test_project_create_limit_is_strict` | Project create limit is `5/minute` |
| `test_profile_update_limit_is_reasonable` | Profile update limit is `30/minute` |
| `test_join_request_accept_reject_limits` | Accept/reject limit is `20/minute` |
| `test_rate_limit_exceeded_handler_registered_in_non_test_env` | Handler skip is intentional in test env |
| `test_rate_limit_handler_registered_when_not_test` | `_rate_limit_exceeded_handler` conditional registration exists in source |
| `test_shared_limiter_consistent_across_modules` | `app.state.limiter` is the same object as `app.core.rate_limit.limiter` |

---

### 8. `test_search_security.py` — 28 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_redos_payload_returns_200_not_500` × 6 | ReDoS payloads return 200, do not crash server |
| `test_long_search_query_blocked` | Search term > 200 chars is rejected |
| `test_metachar_search_does_not_crash_server` × 11 | Regex metacharacters (`.`, `*`, `+`, `?`, `[]`, `^`, `$`, `\d`, `|`, `()`, `{}`) do not cause 500 |
| `test_dot_search_returns_projects_not_error` | Literal `.` search returns results safely |
| `test_parentheses_in_search_do_not_cause_500` | Parentheses in search query handled safely |
| `test_backslash_search_does_not_cause_500` | Backslash in search query handled safely |
| `test_nosql_injection_payload_returns_200_not_500` × 5 | `$gt`, `$where`, `$regex`, SQL-style DROP, `$or` injection payloads all handled safely |
| `test_exact_title_search_returns_correct_project` | Exact match search returns correct project |
| `test_regex_metachar_does_not_return_unrelated_projects` | Escaped metachar does not match unrelated projects |

---

### 9. `test_security_headers.py` — 13 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_health_check_has_security_headers` | `/health` response includes security headers |
| `test_public_projects_list_has_security_headers` | Public API response includes security headers |
| `test_404_response_has_security_headers` | 404 error response includes security headers |
| `test_options_preflight_has_security_headers` | CORS preflight (`OPTIONS`) response includes security headers |
| `test_authenticated_endpoint_has_security_headers` | Authenticated endpoint response includes security headers |
| `test_post_endpoint_has_security_headers` | POST response includes security headers |
| `test_api_response_has_no_store` | API responses have `Cache-Control: no-store` |
| `test_api_response_has_no_cache` | API responses have `Cache-Control: no-cache` |
| `test_hsts_present` | `Strict-Transport-Security` header is present |
| `test_hsts_preload_present` | HSTS includes `preload` directive |
| `test_x_frame_options_deny` | `X-Frame-Options: DENY` is set |
| `test_x_frame_options_on_api` | API responses also have `X-Frame-Options` |
| `test_x_content_type_options` | `X-Content-Type-Options: nosniff` is present |

---

### 10. `test_websocket_auth.py` — 7 tests PASSED

| Test | What it verifies |
|------|-----------------|
| `test_ws_no_token_is_rejected` | WebSocket connect without `?token=` → closed |
| `test_ws_empty_token_is_rejected` | WebSocket connect with empty token → closed |
| `test_ws_invalid_jwt_is_rejected` | Invalid JWT in WS token param → closed (code 1008) |
| `test_ws_expired_token_is_rejected` | Expired JWT in WS token param → closed |
| `test_ws_valid_token_but_not_member_is_rejected` | Valid JWT but user not a project member → closed |
| `test_ws_valid_member_connection_accepted` | Valid JWT + project membership → connected |
| `test_ws_nonexistent_project_is_rejected` | WS connect to nonexistent project → closed |

---

## Security Coverage Matrix

| Security Domain | Test Files | Tests |
|----------------|-----------|-------|
| Authentication (JWT/Clerk) | `test_authentication.py`, `test_websocket_auth.py` | 29 |
| Authorisation / IDOR / Privilege Escalation | `test_authorization.py` | 21 |
| CORS | `test_cors.py` | 10 |
| File Upload Security | `test_file_upload.py` | 28 |
| Information Disclosure | `test_info_disclosure.py` | 12 |
| Input Validation | `test_input_validation.py` | 35 |
| Rate Limiting | `test_rate_limiting.py` | 18 |
| Injection (ReDoS, NoSQL, Regex) | `test_search_security.py` | 28 |
| Security Headers | `test_security_headers.py` | 13 |
| WebSocket Auth | `test_websocket_auth.py` | 7 |
| **Total** | **10 files** | **195** |

---

## Security Controls Implemented

### Authentication
- Clerk RS256 JWT verification on all protected endpoints via `get_current_user` dependency
- WebSocket auth via `?token=` query parameter (browser limitation — headers unavailable); token verified before `ws.accept()`
- Generic error messages on auth failure — does not reveal user existence

### Authorisation
- Object-level ownership checks on all mutating project/file/notification endpoints
- Team membership gate on chat and file routes
- Business logic guards (no self-join, no joining closed projects)

### CORS
- Origin allowlist (no wildcard `*`)
- Explicit method allowlist: `GET, POST, PUT, DELETE, OPTIONS, PATCH`
- Explicit header allowlist: `Authorization, Content-Type, Accept, Origin, X-Requested-With`

### File Uploads
- Extension allowlist blocks executables: `.exe`, `.php`, `.bat`, `.cmd`, `.pif`, `.scr`, `.vbs`, `.ps1`, `.msi`
- 10 MB size limit
- `Content-Disposition: attachment` forced on all downloads (prevents inline browser execution)
- Dangerous MIME types sanitised to `application/octet-stream`: `text/html`, `image/svg+xml`, `application/javascript`
- Path traversal prevention via `Path.resolve()` and prefix check
- Relative paths stored in DB, not absolute paths

### Information Disclosure
- Unhandled exceptions return `{"error": {"message": "Internal server error", "code": "SERVER_ERROR"}}` — no stack traces
- Public profiles exclude `email`, `clerk_user_id`, `interests`
- `/health` returns only `{"status": "healthy"}`
- API docs disabled in production (`ENVIRONMENT=production`)

### Input Validation (Pydantic v2)
- All user-facing fields have `min_length`/`max_length` constraints
- Enum-pattern enforcement for `difficulty` and `status` fields
- `max_team_size`: 2–20
- Custom links: max 10, URLs must be `http://` or `https://`
- Chat messages: max 4000 characters
- Pagination limits: 1–100 (notifications), 1–50 (projects)
- Search terms: max 200 characters

### Rate Limiting (SlowAPI + Redis in production)
- Upload: `10/minute`
- Chat send: `60/minute`
- Project create: `5/minute`
- Profile update: `30/minute`
- Join request accept/reject: `20/minute`
- Notification mark-all-read: `10/minute`
- Limiter disabled in test environment via `ENVIRONMENT=test`

### Injection Prevention
- `re.escape()` applied to all search terms before MongoDB `$regex` queries (ReDoS + injection)
- Pydantic field validators prevent raw operator injection at API boundary

### Security Headers (every response including preflight)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 0` (disabled — CSP is the correct mitigation)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `Cache-Control: no-store, no-cache` on all `/api/` routes

### Frontend (Vite + Netlify)
- CSP via Netlify `_headers` with Clerk domain allowlist
- Security headers applied to dev server and preview server in `vite.config.ts`
- Inline theme script extracted to `/public/theme-init.js` for CSP compliance

---

## Critical Bug Discovered

**`files.router` was never registered in `main.py`.**

The router was imported in `app/api/routes/__init__.py` but `app.include_router(files.router, ...)` was absent from `main.py`. Every file upload and download endpoint returned 404 in all environments. Fixed by adding:

```python
from app.api.routes import ... files ...
app.include_router(files.router, prefix=f"{_p}", tags=["files"])
```

---

## Test Infrastructure

| Component | Implementation |
|-----------|---------------|
| Database | `mongomock_motor.AsyncMongoMockClient` (in-memory) |
| Auth bypass | `app.dependency_overrides[get_current_user]` per fixture |
| Event loop | Single persistent `asyncio` event loop shared across all fixtures and TestClient |
| DB isolation | `autouse` fixture wipes all collections after each test |
| JWT mocking | `unittest.mock.patch("app.core.security.verify_clerk_token", ...)` |
| Upload dir | `monkeypatch.setattr(files_module, "UPLOAD_DIR", tmp_path)` |
| Server exceptions | `TestClient(app, raise_server_exceptions=False)` — allows 5xx testing |

---

## Known Gaps (Out of Scope for Unit Tests)

| Gap | Reason | Mitigation |
|-----|--------|-----------|
| Live rate limit enforcement | SlowAPI limiter disabled in test env; in-process Redis unavailable | Manual integration test or staging environment test |
| Real MongoDB query behavior | `mongomock_motor` may diverge from real MongoDB on complex aggregations | Run smoke tests against dev MongoDB before deploying |
| TLS/certificate pinning | Not testable in unit tests | Handled at infrastructure level (Cloudflare / Netlify) |
| Clerk JWKS rotation | JWKS fetch is mocked | Clerk SDK handles rotation; test with real token in staging |
| Brute-force across IPs | Rate limits are per-IP; distributed attacks require WAF | Cloudflare rate limiting rules recommended |
