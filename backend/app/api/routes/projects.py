"""
Project CRUD routes.
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from datetime import datetime
from app.db.models import User, Project, TeamMember, JoinRequest, Activity, Notification
from app.api.deps import get_current_user
from app.core.xp import award_xp

router = APIRouter()


# ── Schemas ────────────────────────────────────────────────────────────────────

class OwnerInfo(BaseModel):
    id: str
    name: str
    avatar: Optional[str]
    country: str


class ProjectResponse(BaseModel):
    id: str
    title: str
    description: str
    owner_id: str
    owner: OwnerInfo
    tech_stack: List[str]
    roles_needed: List[str]
    difficulty: str
    duration: str
    max_team_size: int
    team_size: int
    status: str
    is_beginner_friendly: bool
    github_url: Optional[str]
    figma_url: Optional[str]
    docs_url: Optional[str]
    notion_url: Optional[str]
    linear_url: Optional[str]
    vercel_url: Optional[str]
    trello_url: Optional[str]
    slack_url: Optional[str]
    discord_url: Optional[str]
    jira_url: Optional[str]
    custom_links: List[dict] = []
    created_at: datetime


class ProjectCreate(BaseModel):
    title: str
    description: str
    tech_stack: List[str] = []
    roles_needed: List[str] = []
    difficulty: str = "beginner"
    duration: str = ""
    max_team_size: int = 5
    is_beginner_friendly: bool = False
    github_url: Optional[str] = None
    figma_url: Optional[str] = None
    docs_url: Optional[str] = None
    notion_url: Optional[str] = None
    linear_url: Optional[str] = None
    vercel_url: Optional[str] = None
    trello_url: Optional[str] = None
    slack_url: Optional[str] = None
    discord_url: Optional[str] = None
    jira_url: Optional[str] = None
    custom_links: List[dict] = []


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    tech_stack: Optional[List[str]] = None
    roles_needed: Optional[List[str]] = None
    difficulty: Optional[str] = None
    duration: Optional[str] = None
    max_team_size: Optional[int] = None
    is_beginner_friendly: Optional[bool] = None
    status: Optional[str] = None
    github_url: Optional[str] = None
    figma_url: Optional[str] = None
    docs_url: Optional[str] = None
    notion_url: Optional[str] = None
    linear_url: Optional[str] = None
    vercel_url: Optional[str] = None
    trello_url: Optional[str] = None
    slack_url: Optional[str] = None
    discord_url: Optional[str] = None
    jira_url: Optional[str] = None
    custom_links: Optional[List[dict]] = None


class ProjectListResponse(BaseModel):
    projects: List[ProjectResponse]
    total: int
    page: int
    total_pages: int


class JoinRequestCreate(BaseModel):
    role: str
    message: str = ""


# ── Helpers ────────────────────────────────────────────────────────────────────

async def _build_response(project: Project) -> ProjectResponse:
    owner = await User.find_one(User.id == project.owner_id)
    owner_info = OwnerInfo(
        id=owner.id if owner else project.owner_id,
        name=owner.name if owner else "Unknown",
        avatar=owner.avatar if owner else None,
        country=owner.country if owner else "",
    )
    return ProjectResponse(
        id=project.id,
        title=project.title,
        description=project.description,
        owner_id=project.owner_id,
        owner=owner_info,
        tech_stack=project.tech_stack,
        roles_needed=project.roles_needed,
        difficulty=project.difficulty,
        duration=project.duration,
        max_team_size=project.max_team_size,
        team_size=project.team_size,
        status=project.status,
        is_beginner_friendly=project.is_beginner_friendly,
        github_url=project.github_url,
        figma_url=project.figma_url,
        docs_url=project.docs_url,
        notion_url=project.notion_url,
        linear_url=project.linear_url,
        vercel_url=project.vercel_url,
        trello_url=project.trello_url,
        slack_url=project.slack_url,
        discord_url=project.discord_url,
        jira_url=project.jira_url,
        custom_links=project.custom_links,
        created_at=project.created_at,
    )


# ── Routes ─────────────────────────────────────────────────────────────────────

@router.get("", response_model=ProjectListResponse)
async def list_projects(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    difficulty: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    tech_stack: Optional[List[str]] = Query(None),
):
    query_filter: dict = {}
    if difficulty:
        query_filter["difficulty"] = difficulty
    if status:
        query_filter["status"] = status
    if tech_stack:
        query_filter["tech_stack"] = {"$all": tech_stack}
    if search:
        query_filter["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
        ]

    total = await Project.find(query_filter).count()
    projects = (
        await Project.find(query_filter)
        .sort("-created_at")
        .skip((page - 1) * limit)
        .limit(limit)
        .to_list()
    )

    responses = [await _build_response(p) for p in projects]
    return ProjectListResponse(
        projects=responses,
        total=total,
        page=page,
        total_pages=max(1, -(-total // limit)),
    )


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return await _build_response(project)


@router.post("", response_model=ProjectResponse, status_code=201)
async def create_project(
    data: ProjectCreate,
    current_user: User = Depends(get_current_user),
):
    project = Project(owner_id=current_user.id, **data.model_dump())
    await project.insert()

    await TeamMember(user_id=current_user.id, project_id=project.id, role="Owner").insert()

    await Activity(
        user_id=current_user.id,
        project_id=project.id,
        activity_type="project_created",
        title="Project created",
        description=f"{current_user.name} created '{project.title}'",
    ).insert()

    await award_xp(current_user, "project_created", f"Created project '{project.title}'")
    return await _build_response(project)


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    data: ProjectUpdate,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the project owner can update this project")

    was_open = project.status == "open"
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    await project.save()

    if was_open and project.status == "closed":
        await award_xp(current_user, "project_completed", f"Completed project '{project.title}'")
        members = await TeamMember.find(TeamMember.project_id == project_id).to_list()
        for member in members:
            if member.user_id != current_user.id:
                await Notification(
                    user_id=member.user_id,
                    type="project_closed",
                    title="Project completed 🎉",
                    body=f"'{project.title}' has been marked as completed.",
                    related_id=project.id,
                ).insert()

    return await _build_response(project)


@router.post("/{project_id}/deletion-request", status_code=200)
async def request_project_deletion(
    project_id: str,
    current_user: User = Depends(get_current_user),
):
    """Owner initiates a deletion request. Notifies all team members to vote."""
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the owner can request deletion")
    if project.deletion_requested_by:
        raise HTTPException(status_code=409, detail="Deletion already requested")

    members = await TeamMember.find(TeamMember.project_id == project_id).to_list()

    # If owner is the only member, delete immediately — no votes needed
    if len(members) <= 1:
        await TeamMember.find(TeamMember.project_id == project_id).delete()
        await JoinRequest.find(JoinRequest.project_id == project_id).delete()
        await Activity.find(Activity.project_id == project_id).delete()
        await Notification.find(Notification.related_id == project_id).delete()
        await project.delete()
        return {"message": "Project deleted", "deleted": True}

    project.deletion_requested_by = current_user.id
    project.deletion_votes = [current_user.id]  # owner auto-approves
    await project.save()

    # Notify all non-owner team members
    for m in members:
        if m.user_id != current_user.id:
            await Notification(
                user_id=m.user_id,
                type="deletion_requested",
                title="Project deletion requested",
                body=f"'{project.title}' owner has requested to delete this project. Your vote is required.",
                related_id=project_id,
            ).insert()

    return {"message": "Deletion request sent to all team members", "deleted": False}


@router.post("/{project_id}/deletion-vote")
async def vote_on_deletion(
    project_id: str,
    approve: bool,
    current_user: User = Depends(get_current_user),
):
    """Team member approves or rejects the deletion request."""
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if not project.deletion_requested_by:
        raise HTTPException(status_code=400, detail="No deletion request pending")

    # Must be a member
    member = await TeamMember.find_one(
        TeamMember.project_id == project_id,
        TeamMember.user_id == current_user.id,
    )
    if not member:
        raise HTTPException(status_code=403, detail="You are not a member of this project")

    if not approve:
        # Any rejection cancels the request
        project.deletion_requested_by = None
        project.deletion_votes = []
        await project.save()
        # Notify owner
        await Notification(
            user_id=project.owner_id,
            type="deletion_rejected",
            title="Deletion request rejected",
            body=f"{current_user.name} rejected the deletion of '{project.title}'.",
            related_id=project_id,
        ).insert()
        return {"message": "Deletion request cancelled"}

    # Add vote if not already voted
    if current_user.id not in project.deletion_votes:
        project.deletion_votes.append(current_user.id)
        await project.save()

    # Check if all members have approved
    all_members = await TeamMember.find(TeamMember.project_id == project_id).to_list()
    total_members = len(all_members)
    approved_count = len(project.deletion_votes)

    if approved_count >= total_members:
        # All approved — delete everything
        await TeamMember.find(TeamMember.project_id == project_id).delete()
        await JoinRequest.find(JoinRequest.project_id == project_id).delete()
        await Activity.find(Activity.project_id == project_id).delete()
        await Notification.find(Notification.related_id == project_id).delete()
        await project.delete()
        return {"message": "Project deleted", "deleted": True}

    return {
        "message": f"Vote recorded ({approved_count}/{total_members} approved)",
        "deleted": False,
        "approved_count": approved_count,
        "total_members": total_members,
    }


@router.delete("/{project_id}/deletion-request")
async def cancel_deletion_request(
    project_id: str,
    current_user: User = Depends(get_current_user),
):
    """Owner cancels their own deletion request."""
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the owner can cancel the deletion request")
    project.deletion_requested_by = None
    project.deletion_votes = []
    await project.save()
    return {"message": "Deletion request cancelled"}


@router.post("/{project_id}/join-requests", status_code=201)
async def submit_join_request(
    project_id: str,
    data: JoinRequestCreate,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.status != "open":
        raise HTTPException(status_code=400, detail="This project is not accepting new members")
    if project.owner_id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot join your own project")

    existing_member = await TeamMember.find_one(
        TeamMember.project_id == project_id, TeamMember.user_id == current_user.id
    )
    if existing_member:
        raise HTTPException(status_code=409, detail="You are already a member of this project")

    existing_request = await JoinRequest.find_one(
        JoinRequest.project_id == project_id,
        JoinRequest.user_id == current_user.id,
        JoinRequest.status == "pending",
    )
    if existing_request:
        raise HTTPException(status_code=409, detail="You already have a pending request for this project")

    join_request = JoinRequest(
        user_id=current_user.id,
        project_id=project_id,
        role=data.role,
        message=data.message,
    )
    await join_request.insert()

    await Notification(
        user_id=project.owner_id,
        type="join_request_received",
        title="New join request",
        body=f"{current_user.name} wants to join '{project.title}' as {data.role}.",
        related_id=project_id,
    ).insert()

    return {"message": "Join request submitted successfully", "id": join_request.id}


@router.get("/{project_id}/join-requests")
async def get_project_join_requests(
    project_id: str,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the project owner can view join requests")

    requests = await JoinRequest.find(JoinRequest.project_id == project_id).to_list()
    result = []
    for req in requests:
        user = await User.find_one(User.id == req.user_id)
        result.append({
            "id": req.id,
            "project_id": req.project_id,
            "user_id": req.user_id,
            "role": req.role,
            "message": req.message,
            "status": req.status,
            "created_at": req.created_at,
            "user": {
                "id": user.id if user else req.user_id,
                "name": user.name if user else "Unknown",
                "avatar": user.avatar if user else None,
                "country": user.country if user else "",
                "skills": user.skills if user else [],
                "bio": user.bio if user else "",
            },
        })
    return result
