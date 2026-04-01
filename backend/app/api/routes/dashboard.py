"""
Dashboard routes.
"""
from fastapi import APIRouter, Depends
from app.db.models import User, Project, TeamMember, JoinRequest
from app.api.deps import get_current_user
from app.api.routes.projects import _build_response

router = APIRouter()


@router.get("/owned-projects")
async def get_owned_projects(current_user: User = Depends(get_current_user)):
    projects = await Project.find(Project.owner_id == current_user.id).to_list()
    return [await _build_response(p) for p in projects]


@router.get("/joined-projects")
async def get_joined_projects(current_user: User = Depends(get_current_user)):
    memberships = await TeamMember.find(TeamMember.user_id == current_user.id).to_list()
    project_ids = [m.project_id for m in memberships]
    projects = await Project.find(
        {"id": {"$in": project_ids}, "owner_id": {"$ne": current_user.id}}
    ).to_list()
    return [await _build_response(p) for p in projects]


@router.get("/pending-counts")
async def get_pending_counts(current_user: User = Depends(get_current_user)):
    owned = await Project.find(Project.owner_id == current_user.id).to_list()
    counts: dict[str, int] = {}
    for project in owned:
        count = await JoinRequest.find(
            JoinRequest.project_id == project.id,
            JoinRequest.status == "pending",
        ).count()
        counts[project.id] = count
    return {"counts": counts}
