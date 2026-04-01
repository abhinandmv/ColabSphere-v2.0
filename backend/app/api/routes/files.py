"""
File upload and management routes.
"""
import os
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File as FastAPIFile
from fastapi.responses import FileResponse as FastAPIFileResponse
from app.db.models import User, Project, TeamMember, ProjectFile, Activity
from app.api.deps import get_current_user
from app.core.xp import award_xp
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

UPLOAD_DIR = "uploads"
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
os.makedirs(UPLOAD_DIR, exist_ok=True)


class FileOut(BaseModel):
    id: str
    filename: str
    file_size: int
    mime_type: str | None
    created_at: datetime
    uploader_name: str | None = None


@router.post("/projects/{project_id}/files", response_model=FileOut, status_code=201)
async def upload_file(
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

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail=f"File exceeds {MAX_FILE_SIZE // (1024*1024)} MB limit")

    ext = os.path.splitext(file.filename or "")[1]
    stored_name = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(UPLOAD_DIR, stored_name)
    with open(file_path, "wb") as f:
        f.write(content)

    record = ProjectFile(
        project_id=project_id,
        uploader_id=current_user.id,
        filename=file.filename or stored_name,
        file_path=file_path,
        file_size=len(content),
        mime_type=file.content_type,
    )
    await record.insert()

    await Activity(
        user_id=current_user.id,
        project_id=project_id,
        activity_type="file_uploaded",
        title="File uploaded",
        description=f"{current_user.name} uploaded '{file.filename}'",
    ).insert()

    await award_xp(current_user, "file_uploaded", f"Uploaded '{file.filename}'")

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

    if not os.path.exists(record.file_path):
        raise HTTPException(status_code=404, detail="File not found on server")

    return FastAPIFileResponse(
        path=record.file_path,
        filename=record.filename,
        media_type=record.mime_type,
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

    if os.path.exists(record.file_path):
        os.remove(record.file_path)
    await record.delete()
    return {"message": "File deleted successfully"}
