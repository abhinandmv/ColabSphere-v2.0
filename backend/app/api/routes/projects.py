"""
Project CRUD routes.
"""
import re
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pymongo import ReturnDocument
from pydantic import BaseModel, Field, HttpUrl, field_validator
from datetime import datetime
from app.db.models import User, Project, TeamMember, JoinRequest, Activity, Notification
from app.api.deps import get_current_user
from app.core.xp import award_xp
from app.core.rate_limit import limiter
from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()


# ── Schemas ────────────────────────────────────────────────────────────────────

class CustomLink(BaseModel):
    label: str = Field(..., min_length=1, max_length=100)
    url: str = Field(..., min_length=1, max_length=500)

    @field_validator("url")
    @classmethod
    def url_must_be_http(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")
        return v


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
    is_seed: bool = False
    # True only while the ghost community account still owns the seed project
    open_to_adopt: bool = False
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
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=5000)
    tech_stack: List[str] = Field(default=[], max_length=30)
    roles_needed: List[str] = Field(default=[], max_length=20)
    difficulty: str = Field(default="beginner", pattern="^(beginner|intermediate|advanced)$")
    duration: str = Field(default="", max_length=100)
    max_team_size: int = Field(default=5, ge=2, le=20)
    is_beginner_friendly: bool = False
    github_url: Optional[str] = Field(default=None, max_length=500)
    figma_url: Optional[str] = Field(default=None, max_length=500)
    docs_url: Optional[str] = Field(default=None, max_length=500)
    notion_url: Optional[str] = Field(default=None, max_length=500)
    linear_url: Optional[str] = Field(default=None, max_length=500)
    vercel_url: Optional[str] = Field(default=None, max_length=500)
    trello_url: Optional[str] = Field(default=None, max_length=500)
    slack_url: Optional[str] = Field(default=None, max_length=500)
    discord_url: Optional[str] = Field(default=None, max_length=500)
    jira_url: Optional[str] = Field(default=None, max_length=500)
    custom_links: List[CustomLink] = Field(default=[], max_length=10)

    @field_validator("tech_stack", "roles_needed", mode="before")
    @classmethod
    def items_max_length(cls, v):
        if isinstance(v, list):
            for item in v:
                if isinstance(item, str) and len(item) > 100:
                    raise ValueError("Each item must be 100 characters or fewer")
        return v


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, min_length=1, max_length=5000)
    tech_stack: Optional[List[str]] = Field(default=None, max_length=30)
    roles_needed: Optional[List[str]] = Field(default=None, max_length=20)
    difficulty: Optional[str] = Field(default=None, pattern="^(beginner|intermediate|advanced)$")
    duration: Optional[str] = Field(default=None, max_length=100)
    max_team_size: Optional[int] = Field(default=None, ge=2, le=20)
    is_beginner_friendly: Optional[bool] = None
    status: Optional[str] = Field(default=None, pattern="^(open|closed)$")
    github_url: Optional[str] = Field(default=None, max_length=500)
    figma_url: Optional[str] = Field(default=None, max_length=500)
    docs_url: Optional[str] = Field(default=None, max_length=500)
    notion_url: Optional[str] = Field(default=None, max_length=500)
    linear_url: Optional[str] = Field(default=None, max_length=500)
    vercel_url: Optional[str] = Field(default=None, max_length=500)
    trello_url: Optional[str] = Field(default=None, max_length=500)
    slack_url: Optional[str] = Field(default=None, max_length=500)
    discord_url: Optional[str] = Field(default=None, max_length=500)
    jira_url: Optional[str] = Field(default=None, max_length=500)
    custom_links: Optional[List[CustomLink]] = Field(default=None, max_length=10)


class ProjectListResponse(BaseModel):
    projects: List[ProjectResponse]
    total: int
    page: int
    total_pages: int


class JoinRequestCreate(BaseModel):
    role: str = Field(..., min_length=1, max_length=100)
    message: str = Field(default="", max_length=1000)


# ── Helpers ────────────────────────────────────────────────────────────────────

async def _build_response(project: Project) -> ProjectResponse:
    owner = await User.find_one(User.id == project.owner_id)
    owner_info = OwnerInfo(
        id=owner.id if owner else project.owner_id,
        name=owner.name or "Unknown" if owner else "Unknown",
        avatar=owner.avatar if owner else None,
        country=owner.country or "" if owner else "",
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
        is_seed=project.is_seed,
        open_to_adopt=project.is_seed and project.owner_id == settings.GHOST_COMMUNITY_ID,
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
    limit: int = Query(20, ge=1, le=50),
    difficulty: Optional[str] = Query(None, pattern="^(beginner|intermediate|advanced)$"),
    status: Optional[str] = Query(None, pattern="^(open|closed)$"),
    search: Optional[str] = Query(None, max_length=200),
    tech_stack: Optional[List[str]] = Query(None),
    is_seed: Optional[bool] = Query(None),
):
    query_filter: dict = {}
    if difficulty:
        query_filter["difficulty"] = difficulty
    if status:
        query_filter["status"] = status
    if is_seed is not None:
        query_filter["is_seed"] = is_seed
    if tech_stack:
        query_filter["tech_stack"] = {"$all": tech_stack}
    if search:
        # Escape regex metacharacters to prevent ReDoS
        escaped = re.escape(search)
        query_filter["$or"] = [
            {"title": {"$regex": escaped, "$options": "i"}},
            {"description": {"$regex": escaped, "$options": "i"}},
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
@limiter.limit("5/minute")
async def create_project(
    request: Request,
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
        description=f"{current_user.name} created a new project",
    ).insert()

    await award_xp(current_user, "project_created", "Created a project")
    logger.info("Project created: id=%s owner=%s", project.id, current_user.id)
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
    update_data = data.model_dump(exclude_unset=True)
    # Convert CustomLink objects back to dicts for storage
    if "custom_links" in update_data and update_data["custom_links"] is not None:
        update_data["custom_links"] = [
            cl if isinstance(cl, dict) else cl.model_dump()
            for cl in update_data["custom_links"]
        ]
    for field, value in update_data.items():
        setattr(project, field, value)
    await project.save()

    if was_open and project.status == "closed":
        await award_xp(current_user, "project_completed", "Completed a project")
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
        logger.info("Project deleted (solo owner): id=%s", project_id)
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
                body=f"The project owner has requested to delete this project. Your vote is required.",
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
            body="A team member rejected the deletion request.",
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
        logger.info("Project deleted (unanimous vote): id=%s", project_id)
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


async def _join_seed_project(project: Project, user: User, data: "JoinRequestCreate") -> dict:
    """
    Join flow for community starter projects (is_seed=True). No approval cycle:

      1. If the project is still owned by the ghost community account, the caller
         atomically takes ownership. The update only matches while owner_id is
         still the ghost id, so with concurrent joiners exactly one wins.
      2. Otherwise (already adopted, slots remaining) the caller joins the team
         instantly as a regular member.
    """
    collection = Project.get_pymongo_collection()
    ghost_id = settings.GHOST_COMMUNITY_ID
    became_owner = False

    if project.owner_id == ghost_id:
        # Atomic ownership flip — matches ONLY while nobody has adopted yet.
        updated = await collection.find_one_and_update(
            {"_id": project.id, "owner_id": ghost_id},
            {"$set": {"owner_id": user.id}},
            return_document=ReturnDocument.AFTER,
        )
        if updated:
            became_owner = True

    if became_owner:
        await TeamMember(user_id=user.id, project_id=project.id, role="Owner").insert()
        await Activity(
            user_id=user.id,
            project_id=project.id,
            activity_type="user_joined",
            title="Adopted a starter project",
            description=f"{user.name} adopted '{project.title}' from the community and became its owner",
        ).insert()
        await award_xp(user, "became_owner", f"Adopted the starter project '{project.title}'")
        await Notification(
            user_id=user.id,
            type="join_request_accepted",
            title="You are now the owner! 🎉",
            body=f"You adopted '{project.title}' — it's yours to lead. Good luck!",
            related_id=project.id,
        ).insert()
        logger.info("Starter project adopted: project=%s new_owner=%s", project.id, user.id)
        return {
            "message": "You adopted this project and are now its owner",
            "id": None,
            "auto_accepted": True,
            "became_owner": True,
        }

    # Already adopted — join instantly while a slot remains (atomic $inc guard
    # prevents overfilling when several instant joiners land together).
    result = await collection.update_one(
        {"_id": project.id, "team_size": {"$lt": project.max_team_size}},
        {"$inc": {"team_size": 1}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=409, detail="This starter project just filled up")

    join_request = JoinRequest(
        user_id=user.id,
        project_id=project.id,
        role=data.role,
        message=data.message,
        status="accepted",
    )
    await join_request.insert()

    await TeamMember(user_id=user.id, project_id=project.id, role=data.role).insert()

    # Close the project if this join filled the last slot
    fresh = await Project.find_one(Project.id == project.id)
    if fresh and fresh.team_size >= fresh.max_team_size and fresh.status == "open":
        fresh.status = "closed"
        await fresh.save()

    await Activity(
        user_id=user.id,
        project_id=project.id,
        activity_type="user_joined",
        title="Joined a project",
        description=f"A new member joined '{project.title}' as {data.role}",
    ).insert()

    await award_xp(user, "joined_team", f"Joined '{project.title}'")

    await Notification(
        user_id=user.id,
        type="join_request_accepted",
        title="Welcome to the team! 🎉",
        body=f"You've been accepted into '{project.title}' as {data.role}.",
        related_id=project.id,
    ).insert()

    logger.info("Instant join on starter project: project=%s user=%s", project.id, user.id)
    return {
        "message": "Welcome to the team! Starter projects accept members instantly.",
        "id": join_request.id,
        "auto_accepted": True,
        "became_owner": False,
    }


@router.post("/{project_id}/join-requests", status_code=201)
@limiter.limit("10/minute")
async def submit_join_request(
    request: Request,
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

    # Community starter projects: instant joins, no approval cycle
    if project.is_seed:
        return await _join_seed_project(project, current_user, data)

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
        body=f"Someone wants to join '{project.title}' as {data.role}.",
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
