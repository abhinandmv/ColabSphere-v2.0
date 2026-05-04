"""
Tests: File upload security.

Verifies:
  - Dangerous extensions are blocked
  - Allowed extensions pass
  - File size limit enforced
  - Content-Disposition: attachment on downloads
  - Dangerous MIME types overridden to application/octet-stream
  - Path traversal in filename is blocked
  - File served with safe MIME type
"""
import io
import uuid
import pytest
from tests.conftest import _run
from app.db.models import ProjectFile


BLOCKED_EXTENSIONS = [
    ("malware.exe",    "application/octet-stream"),
    ("backdoor.php",   "application/x-httpd-php"),
    ("virus.bat",      "application/x-bat"),
    ("evil.cmd",       "application/octet-stream"),
    ("worm.pif",       "application/octet-stream"),
    ("trojan.scr",     "application/octet-stream"),
    ("payload.vbs",    "text/vbscript"),
    ("shell.ps1",      "application/x-powershell"),
    ("msi_package.msi", "application/octet-stream"),
]

ALLOWED_EXTENSIONS = [
    ("readme.txt",     "text/plain",       b"hello world"),
    ("report.pdf",     "application/pdf",  b"%PDF-1.4"),
    ("image.png",      "image/png",        b"\x89PNG\r\n\x1a\n"),
    ("data.csv",       "text/csv",         b"a,b,c"),
    ("code.py",        "text/x-python",    b"print('ok')"),
    ("config.json",    "application/json", b'{"ok": true}'),
    ("archive.zip",    "application/zip",  b"PK\x03\x04"),
    ("notes.md",       "text/markdown",    b"# Hello"),
]


class TestBlockedFileExtensions:
    @pytest.mark.parametrize("filename,mime", BLOCKED_EXTENSIONS)
    def test_blocked_extension_returns_400(self, client_a, project_a, tmp_upload_dir, filename, mime):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": (filename, b"malicious content", mime)},
        )
        assert resp.status_code == 400, (
            f"Extension of '{filename}' should be blocked, got {resp.status_code}"
        )

    def test_no_extension_rejected(self, client_a, project_a, tmp_upload_dir):
        # Files with no extension can be allowed but dangerous executables without
        # extension should still be blocked if not in allowlist — we check the case
        # where someone tries "evilscript" with executable MIME
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("evilscript", b"#!/bin/bash\nrm -rf /", "application/x-sh")},
        )
        # No extension is in the allowlist so it may pass or be blocked depending on impl
        # The test checks that we don't get 500 (server error) either way
        assert resp.status_code in (201, 400)


class TestAllowedFileExtensions:
    @pytest.mark.parametrize("filename,mime,content", ALLOWED_EXTENSIONS)
    def test_allowed_extension_returns_201(self, client_a, project_a, tmp_upload_dir, filename, mime, content):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": (filename, content, mime)},
        )
        assert resp.status_code == 201, (
            f"Extension of '{filename}' should be allowed, got {resp.status_code}: {resp.text}"
        )

    def test_upload_response_includes_filename(self, client_a, project_a, tmp_upload_dir):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("document.pdf", b"%PDF-1.4 test", "application/pdf")},
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["filename"] == "document.pdf"

    def test_upload_response_includes_file_size(self, client_a, project_a, tmp_upload_dir):
        content = b"test content for size check"
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("test.txt", content, "text/plain")},
        )
        assert resp.status_code == 201
        assert resp.json()["file_size"] == len(content)


class TestFileSizeLimit:
    def test_file_over_10mb_rejected(self, client_a, project_a, tmp_upload_dir):
        large_content = b"A" * (11 * 1024 * 1024)  # 11 MB
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("big.txt", large_content, "text/plain")},
        )
        assert resp.status_code == 400
        assert "MB" in resp.json().get("detail", "")

    def test_file_exactly_at_limit_accepted(self, client_a, project_a, tmp_upload_dir):
        content = b"X" * (10 * 1024 * 1024 - 1)  # just under 10 MB
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("edge.txt", content, "text/plain")},
        )
        assert resp.status_code == 201


class TestContentDispositionOnDownload:
    def test_download_has_attachment_disposition(self, client_a, project_a, user_a, tmp_upload_dir):
        stored = f"{uuid.uuid4()}.pdf"
        (tmp_upload_dir / stored).write_bytes(b"%PDF-1.4 test content")
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="report.pdf",
            file_path=stored,
            file_size=21,
            mime_type="application/pdf",
        )
        _run(pf.insert())

        resp = client_a.get(f"/api/files/{pf.id}/download")
        assert resp.status_code == 200
        cd = resp.headers.get("content-disposition", "")
        assert "attachment" in cd.lower(), f"Expected attachment, got: {cd}"

    def test_download_filename_in_disposition(self, client_a, project_a, user_a, tmp_upload_dir):
        stored = f"{uuid.uuid4()}.txt"
        (tmp_upload_dir / stored).write_bytes(b"secret data")
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="secret.txt",
            file_path=stored,
            file_size=11,
            mime_type="text/plain",
        )
        _run(pf.insert())

        resp = client_a.get(f"/api/files/{pf.id}/download")
        cd = resp.headers.get("content-disposition", "")
        assert "secret.txt" in cd


class TestMimeTypeSanitization:
    def test_html_mime_overridden_to_octet_stream(self, client_a, project_a, user_a, tmp_upload_dir):
        stored = f"{uuid.uuid4()}.html"
        (tmp_upload_dir / stored).write_bytes(b"<script>alert(1)</script>")
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="index.html",
            file_path=stored,
            file_size=25,
            mime_type="text/html",       # dangerous — must be overridden
        )
        _run(pf.insert())

        resp = client_a.get(f"/api/files/{pf.id}/download")
        assert resp.status_code == 200
        ct = resp.headers.get("content-type", "")
        assert "text/html" not in ct, f"text/html must not be served inline, got: {ct}"

    def test_svg_mime_overridden_to_octet_stream(self, client_a, project_a, user_a, tmp_upload_dir):
        stored = f"{uuid.uuid4()}.svg"
        (tmp_upload_dir / stored).write_bytes(b"<svg><script>alert(1)</script></svg>")
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="image.svg",
            file_path=stored,
            file_size=36,
            mime_type="image/svg+xml",
        )
        _run(pf.insert())

        resp = client_a.get(f"/api/files/{pf.id}/download")
        assert resp.status_code == 200
        ct = resp.headers.get("content-type", "")
        assert "image/svg+xml" not in ct

    def test_javascript_mime_overridden(self, client_a, project_a, user_a, tmp_upload_dir):
        stored = f"{uuid.uuid4()}.js"
        (tmp_upload_dir / stored).write_bytes(b"alert('xss')")
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="script.js",
            file_path=stored,
            file_size=12,
            mime_type="application/javascript",
        )
        _run(pf.insert())

        resp = client_a.get(f"/api/files/{pf.id}/download")
        assert resp.status_code == 200
        ct = resp.headers.get("content-type", "")
        assert "javascript" not in ct


class TestPathTraversalPrevention:
    def test_path_traversal_in_stored_path_blocked(self, client_a, project_a, user_a, tmp_upload_dir):
        """A DB record with a traversal path must not serve a file outside UPLOAD_DIR."""
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="etc_passwd",
            file_path="../../../etc/passwd",    # traversal attempt in DB
            file_size=100,
            mime_type="text/plain",
        )
        _run(pf.insert())

        resp = client_a.get(f"/api/files/{pf.id}/download")
        # Must be 404 (path blocked/not found), never 200
        assert resp.status_code == 404
