"""
File upload and management routes.
"""
import os
import uuid
import logging
from pathlib import Path
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File as FastAPIFile
from fastapi.responses import FileResponse as FastAPIFileResponse
from app.db.models import User, Project, TeamMember, ProjectFile, Activity
from app.api.deps import get_current_user
from app.core.xp import award_xp
from app.core.config import settings
from app.core.rate_limit import limiter
from pydantic import BaseModel
from datetime import datetime

logger = logging.getLogger(__name__)

router = APIRouter()

UPLOAD_DIR = Path("uploads").resolve()
UPLOAD_DIR.mkdir(exist_ok=True)

# Allowlist of safe file extensions for a collaboration platform.
# All files are served as attachments; this list prevents web-executable uploads.
ALLOWED_EXTENSIONS: frozenset[str] = frozenset({
    # Documents
    ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
    ".odt", ".ods", ".odp",
    # Text / code
    ".txt", ".md", ".rst", ".csv",
    ".py", ".js", ".ts", ".jsx", ".tsx", ".css", ".scss", ".sass", ".less",
    ".html", ".htm", ".xml", ".json", ".yaml", ".yml", ".toml", ".env",
    ".java", ".c", ".cpp", ".h", ".hpp", ".cs", ".go", ".rs", ".rb",
    ".swift", ".kt", ".kts", ".scala", ".clj", ".hs", ".ml", ".elm",
    ".dart", ".sh", ".bash", ".zsh", ".fish", ".sql", ".graphql", ".proto",
    ".gitignore", ".dockerignore", ".editorconfig",
    # Images (served as attachment — SVG is safe as download)
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".tiff", ".ico", ".svg",
    # Archives
    ".zip", ".tar", ".gz", ".bz2", ".xz", ".7z",
    # Media
    ".mp4", ".mov", ".avi", ".mkv", ".webm", ".mp3", ".wav", ".ogg", ".flac",
})

# MIME types that must not be served inline — override to octet-stream
UNSAFE_INLINE_MIMES: frozenset[str] = frozenset({
    "text/html",
    "application/xhtml+xml",
    "image/svg+xml",
    "application/javascript",
    "text/javascript",
    "application/x-httpd-php",
    "application/x-sh",
    "text/x-script.python",
})


def _safe_mime(mime: str | None) -> str:
    """Return a safe MIME type, overriding dangerous ones."""
    if not mime or mime.strip().lower() in UNSAFE_INLINE_MIMES:
        return "application/octet-stream"
    return mime


class FileOut(BaseModel):
    id: str
    filename: str
    file_size: int
    mime_type: str | None
    created_at: datetime
    uploader_name: str | None = None


@router.post("/projects/{project_id}/files", response_model=FileOut, status_code=201)
@limiter.limit("10/minute")
async def upload_file(
    request: Request,
    project_id: str,
    file: UploadFile = FastAPIFile(...),
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    member = await TeamMember.find_one(
        TeamMember.project_id == project_id, TeamMember.user_id == current_user.id
    )
    if not member:
        raise HTTPException(status_code=403, detail="Only team members can upload files")

    # Validate extension against allowlist
    original_name = file.filename or "upload"
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext or 'no extension'}' is not allowed",
        )

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds {settings.MAX_UPLOAD_SIZE // (1024 * 1024)} MB limit",
        )

    # Store with UUID name to prevent enumeration; keep extension for content-type hints
    stored_name = f"{uuid.uuid4()}{ext}"
    file_path = UPLOAD_DIR / stored_name

    # Confirm the resolved path stays inside UPLOAD_DIR (defence-in-depth)
    if not str(file_path).startswith(str(UPLOAD_DIR)):
        raise HTTPException(status_code=400, detail="Invalid file path")

    with open(file_path, "wb") as f:
        f.write(content)

    safe_mime = _safe_mime(file.content_type)

    record = ProjectFile(
        project_id=project_id,
        uploader_id=current_user.id,
        filename=original_name,
        file_path=stored_name,       # store relative name only, not absolute path
        file_size=len(content),
        mime_type=safe_mime,
    )
    await record.insert()

    await Activity(
        user_id=current_user.id,
        project_id=project_id,
        activity_type="file_uploaded",
        title="File uploaded",
        description=f"{current_user.name} uploaded a file",
    ).insert()

    await award_xp(current_user, "file_uploaded", "Uploaded a file")
    logger.info("File uploaded: project=%s uploader=%s size=%d", project_id, current_user.id, len(content))

    return FileOut(
        id=record.id,
        filename=record.filename,
        file_size=record.file_size,
        mime_type=record.mime_type,
        created_at=record.created_at,
        uploader_name=current_user.name,
    )


@router.get("/projects/{project_id}/files", response_model=List[FileOut])
async def list_project_files(
    project_id: str,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    member = await TeamMember.find_one(
        TeamMember.project_id == project_id, TeamMember.user_id == current_user.id
    )
    if not member:
        raise HTTPException(status_code=403, detail="Only team members can view files")

    files = await ProjectFile.find(ProjectFile.project_id == project_id).sort("-created_at").to_list()
    result = []
    for f in files:
        uploader = await User.find_one(User.id == f.uploader_id)
        result.append(FileOut(
            id=f.id,
            filename=f.filename,
            file_size=f.file_size,
            mime_type=f.mime_type,
            created_at=f.created_at,
            uploader_name=uploader.name if uploader else None,
        ))
    return result


@router.get("/files/{file_id}/download")
async def download_file(
    file_id: str,
    current_user: User = Depends(get_current_user),
):
    record = await ProjectFile.find_one(ProjectFile.id == file_id)
    if not record:
        raise HTTPException(status_code=404, detail="File not found")

    member = await TeamMember.find_one(
        TeamMember.project_id == record.project_id, TeamMember.user_id == current_user.id
    )
    if not member:
        raise HTTPException(status_code=403, detail="Only team members can download files")

    # Resolve the file path and verify it stays within UPLOAD_DIR (path traversal guard)
    file_path = (UPLOAD_DIR / record.file_path).resolve()
    if not str(file_path).startswith(str(UPLOAD_DIR)):
        logger.warning("Path traversal attempt: file_id=%s path=%s", file_id, record.file_path)
        raise HTTPException(status_code=404, detail="File not found")

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on server")

    safe_mime = _safe_mime(record.mime_type)

    return FastAPIFileResponse(
        path=str(file_path),
        filename=record.filename,
        media_type=safe_mime,
        headers={"Content-Disposition": f'attachment; filename="{record.filename}"'},
    )


@router.delete("/files/{file_id}")
async def delete_file(
    file_id: str,
    current_user: User = Depends(get_current_user),
):
    record = await ProjectFile.find_one(ProjectFile.id == file_id)
    if not record:
        raise HTTPException(status_code=404, detail="File not found")

    project = await Project.find_one(Project.id == record.project_id)
    if record.uploader_id != current_user.id and (not project or project.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Only the uploader or project owner can delete files")

    file_path = (UPLOAD_DIR / record.file_path).resolve()
    if str(file_path).startswith(str(UPLOAD_DIR)) and file_path.exists():
        file_path.unlink()

    await record.delete()
    logger.info("File deleted: file_id=%s by user=%s", file_id, current_user.id)
    return {"message": "File deleted successfully"}
