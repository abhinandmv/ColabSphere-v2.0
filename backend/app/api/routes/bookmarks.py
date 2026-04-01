"""
Bookmark routes.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from app.db.models import User, Project, ProjectBookmark
from app.api.deps import get_current_user
from app.api.routes.projects import _build_response

router = APIRouter()


@router.post("/{project_id}", status_code=201)
async def bookmark_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    existing = await ProjectBookmark.find_one(
        ProjectBookmark.user_id == current_user.id,
        ProjectBookmark.project_id == project_id,
    )
    if existing:
        raise HTTPException(status_code=400, detail="Project already bookmarked")

    await ProjectBookmark(user_id=current_user.id, project_id=project_id).insert()
    return {"message": "Project bookmarked successfully"}


@router.delete("/{project_id}")
async def unbookmark_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
):
    bookmark = await ProjectBookmark.find_one(
        ProjectBookmark.user_id == current_user.id,
        ProjectBookmark.project_id == project_id,
    )
    if not bookmark:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    await bookmark.delete()
    return {"message": "Bookmark removed successfully"}


@router.get("")
async def get_bookmarked_projects(current_user: User = Depends(get_current_user)):
    bookmarks = await ProjectBookmark.find(ProjectBookmark.user_id == current_user.id).to_list()
    project_ids = [b.project_id for b in bookmarks]
    projects = await Project.find({"id": {"$in": project_ids}}).to_list()
    return [await _build_response(p) for p in projects]


@router.get("/check/{project_id}")
async def check_bookmark_status(
    project_id: str,
    current_user: User = Depends(get_current_user),
):
    bookmark = await ProjectBookmark.find_one(
        ProjectBookmark.user_id == current_user.id,
        ProjectBookmark.project_id == project_id,
    )
    return {"is_bookmarked": bookmark is not None}
