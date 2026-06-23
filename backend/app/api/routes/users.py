"""
User routes for profile management.
"""
import logging
from fastapi import APIRouter, HTTPException, Request, status, Depends
from app.db.models import User, Project, TeamMember, JoinRequest, ChatMessage, ProjectBookmark, Activity, Notification, XPEvent, ProjectFile
from app.api.deps import get_current_user
from app.core.rate_limit import limiter
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
from pathlib import Path

logger = logging.getLogger(__name__)
router = APIRouter()

_URL_MAX = 500
_TEXT_MAX = 1000


class UserResponse(BaseModel):
    id: str
    clerk_user_id: str
    email: str
    name: str
    avatar: Optional[str]
    country: str
    timezone: str
    skills: List[str]
    interests: List[str]
    bio: str
    github: Optional[str]
    linkedin: Optional[str]
    onboarding_completed: bool
    terms_accepted_at: Optional[datetime]
    privacy_accepted_at: Optional[datetime]
    xp_points: int
    level: str
    created_at: datetime


class UserPublic(BaseModel):
    id: str
    name: str
    avatar: Optional[str]
    country: str
    skills: List[str]
    bio: str
    github: Optional[str]
    linkedin: Optional[str]
    xp_points: int
    level: str
    created_at: datetime


class UserUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    avatar: Optional[str] = Field(default=None, max_length=_URL_MAX)
    country: Optional[str] = Field(default=None, max_length=100)
    timezone: Optional[str] = Field(default=None, max_length=100)
    skills: Optional[List[str]] = Field(default=None, max_length=50)
    interests: Optional[List[str]] = Field(default=None, max_length=50)
    bio: Optional[str] = Field(default=None, max_length=_TEXT_MAX)
    github: Optional[str] = Field(default=None, max_length=_URL_MAX)
    linkedin: Optional[str] = Field(default=None, max_length=_URL_MAX)
    onboarding_completed: Optional[bool] = None

    @field_validator("github", "linkedin", "avatar", mode="before")
    @classmethod
    def validate_url(cls, v):
        if v is not None and v != "" and not v.startswith(("http://", "https://")):
            raise ValueError("Must be a valid URL starting with http:// or https://")
        return v

    @field_validator("skills", "interests", mode="before")
    @classmethod
    def items_max_length(cls, v):
        if isinstance(v, list):
            for item in v:
                if isinstance(item, str) and len(item) > 100:
                    raise ValueError("Each item must be 100 characters or fewer")
        return v


def _to_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        clerk_user_id=user.clerk_user_id,
        email=user.email,
        name=user.name,
        avatar=user.avatar,
        country=user.country,
        timezone=user.timezone,
        skills=user.skills,
        interests=user.interests,
        bio=user.bio,
        github=user.github,
        linkedin=user.linkedin,
        onboarding_completed=user.onboarding_completed,
        terms_accepted_at=user.terms_accepted_at,
        privacy_accepted_at=user.privacy_accepted_at,
        xp_points=user.xp_points,
        level=user.level,
        created_at=user.created_at,
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return _to_response(current_user)


@router.put("/me", response_model=UserResponse)
@limiter.limit("30/minute")
async def update_current_user_profile(
    request: Request,
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
):
    from app.core.xp import award_xp

    update_data = user_update.model_dump(exclude_unset=True)

    was_onboarded = current_user.onboarding_completed
    for field, value in update_data.items():
        setattr(current_user, field, value)

    if not was_onboarded and current_user.onboarding_completed:
        await award_xp(current_user, "onboarding_completed", "Completed profile onboarding")
    else:
        await current_user.save()

    logger.info("Profile updated: user=%s", current_user.id)
    return _to_response(current_user)


@router.get("/{user_id}", response_model=UserPublic)
async def get_user_public_profile(user_id: str):
    user = await User.find_one(User.id == user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return UserPublic(
        id=user.id,
        name=user.name,
        avatar=user.avatar,
        country=user.country,
        skills=user.skills,
        bio=user.bio,
        github=user.github,
        linkedin=user.linkedin,
        xp_points=user.xp_points,
        level=user.level,
        created_at=user.created_at,
    )


class ConsentRequest(BaseModel):
    terms: bool
    privacy: bool


@router.post("/me/consent", response_model=UserResponse)
@limiter.limit("10/minute")
async def accept_consent(
    request: Request,
    body: ConsentRequest,
    current_user: User = Depends(get_current_user),
):
    """Record that the authenticated user has accepted the Terms of Service and Privacy Policy."""
    if not body.terms or not body.privacy:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Both Terms of Service and Privacy Policy must be accepted.",
        )
    now = datetime.now(tz=timezone.utc)
    current_user.terms_accepted_at = now
    current_user.privacy_accepted_at = now
    await current_user.save()
    logger.info("Consent recorded: user=%s at=%s", current_user.id, now.isoformat())
    return _to_response(current_user)


# ─── Data Export & Deletion ────────────────────────────────────────────────────

UPLOAD_DIR = Path("uploads").resolve()

async def _anonymize_user_chats(user_id: str) -> int:
    """Anonymize all chat messages sent by the user (per policy: shown as 'Deleted User')."""
    chats = await ChatMessage.find(ChatMessage.user_id == user_id).to_list()
    count = 0
    for chat in chats:
        chat.content = "Deleted User"
        chat.user_id = ""  # clear reference
        await chat.save()
        count += 1
    return count


async def _cleanup_user_files(user_id: str) -> int:
    """Delete physical files and DB records for files uploaded by the user."""
    files = await ProjectFile.find(ProjectFile.uploader_id == user_id).to_list()
    count = 0
    for record in files:
        try:
            file_path = (UPLOAD_DIR / record.file_path).resolve()
            if str(file_path).startswith(str(UPLOAD_DIR)) and file_path.exists():
                file_path.unlink()
        except Exception as e:
            logger.warning("Failed to delete file %s: %s", record.id, e)
        await record.delete()
        count += 1
    return count


async def _handle_owned_projects(user_id: str, user_name: str) -> Dict[str, int]:
    """Handle projects owned by the user.
    - Solo projects (no other team members): fully delete project + related data + files.
    - Projects with teams: trigger the automatic voting system (set deletion request + vote).
    """
    owned = await Project.find(Project.owner_id == user_id).to_list()
    solo_deleted = 0
    team_votes_triggered = 0

    for project in owned:
        members = await TeamMember.find(TeamMember.project_id == project.id).to_list()
        other_members = [m for m in members if m.user_id != user_id]

        if len(other_members) == 0:
            # Solo project: full delete (reuse similar logic from project deletion)
            await TeamMember.find(TeamMember.project_id == project.id).delete()
            await JoinRequest.find(JoinRequest.project_id == project.id).delete()
            await Activity.find(Activity.project_id == project.id).delete()
            await Notification.find(Notification.related_id == project.id).delete()

            # Delete all files for this project
            project_files = await ProjectFile.find(ProjectFile.project_id == project.id).to_list()
            for pf in project_files:
                try:
                    fp = (UPLOAD_DIR / pf.file_path).resolve()
                    if str(fp).startswith(str(UPLOAD_DIR)) and fp.exists():
                        fp.unlink()
                except Exception:
                    pass
                await pf.delete()

            await project.delete()
            solo_deleted += 1
            logger.info("Solo project auto-deleted on user deletion: %s", project.id)
        else:
            # Trigger automatic voting system
            if not project.deletion_requested_by:
                project.deletion_requested_by = user_id
                project.deletion_votes = [user_id]
                await project.save()

                # Notify other members
                for member in other_members:
                    await Notification(
                        user_id=member.user_id,
                        type="deletion_requested",
                        title="Project deletion triggered by owner account deletion",
                        body=f"The owner of '{project.title}' has requested account deletion. This has started the project deletion voting process. Please vote to approve or reject.",
                        related_id=project.id,
                        created_at=datetime.now(timezone.utc)
                    ).insert()

                team_votes_triggered += 1
                logger.info("Deletion vote auto-triggered for project %s due to owner deletion", project.id)

    return {"solo_deleted": solo_deleted, "team_votes_triggered": team_votes_triggered}


@router.post("/me/request-deletion")
@limiter.limit("3/hour")
async def request_account_deletion(
    request: Request,
    current_user: User = Depends(get_current_user),
):
    """Request deletion of the user's account and data.
    - Chats by the user are anonymized.
    - Personal associations (bookmarks, join requests, etc.) are removed.
    - Solo owned projects are fully deleted.
    - Projects with teams trigger the automatic voting system.
    - Uploaded files (DB + physical) are deleted.
    - The account is marked for deletion (processed within 30 days per policy).
    """
    if current_user.deletion_requested_at:
        raise HTTPException(status_code=409, detail="Deletion has already been requested.")

    now = datetime.now(tz=timezone.utc)
    current_user.deletion_requested_at = now
    await current_user.save()

    # 1. Anonymize chats
    chats_anonymized = await _anonymize_user_chats(current_user.id)

    # 2. Delete user's uploaded files (physical + records)
    files_deleted = await _cleanup_user_files(current_user.id)

    # 3. Handle owned projects (solo delete or trigger vote)
    project_stats = await _handle_owned_projects(current_user.id, current_user.name)

    # 4. Clean personal data
    await ProjectBookmark.find(ProjectBookmark.user_id == current_user.id).delete()
    await JoinRequest.find(JoinRequest.user_id == current_user.id).delete()
    await Notification.find(Notification.user_id == current_user.id).delete()
    await Activity.find(Activity.user_id == current_user.id).delete()
    await XPEvent.find(XPEvent.user_id == current_user.id).delete()
    await TeamMember.find(TeamMember.user_id == current_user.id).delete()

    # 5. Delete the user record itself (after cleanup)
    user_id = current_user.id
    await current_user.delete()

    logger.info(
        "Account deletion requested and processed for user=%s. Chats anonymized=%s, files=%s, projects=%s",
        user_id, chats_anonymized, files_deleted, project_stats
    )

    return {
        "message": "Account deletion requested. Your data will be processed within 30 days as per our policy. Chats have been anonymized, solo projects deleted, and projects with teams have had deletion voting triggered.",
        "deletion_requested_at": now.isoformat(),
        "chats_anonymized": chats_anonymized,
        "files_deleted": files_deleted,
        "projects": project_stats,
    }


@router.get("/me/export")
@limiter.limit("5/hour")
async def export_my_data(request: Request, current_user: User = Depends(get_current_user)) -> Dict[str, Any]:
    """Export all personal data for the user as JSON (metadata + records)."""
    # Profile
    profile = {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "avatar": current_user.avatar,
        "country": current_user.country,
        "timezone": current_user.timezone,
        "skills": current_user.skills,
        "interests": current_user.interests,
        "bio": current_user.bio,
        "github": current_user.github,
        "linkedin": current_user.linkedin,
        "xp_points": current_user.xp_points,
        "level": current_user.level,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
        "onboarding_completed": current_user.onboarding_completed,
    }

    # Related data
    bookmarks = await ProjectBookmark.find(ProjectBookmark.user_id == current_user.id).to_list()
    join_requests = await JoinRequest.find(JoinRequest.user_id == current_user.id).to_list()
    activities = await Activity.find(Activity.user_id == current_user.id).to_list()
    xp_events = await XPEvent.find(XPEvent.user_id == current_user.id).to_list()
    team_members = await TeamMember.find(TeamMember.user_id == current_user.id).to_list()
    chat_messages = await ChatMessage.find(ChatMessage.user_id == current_user.id).to_list()
    uploaded_files = await ProjectFile.find(ProjectFile.uploader_id == current_user.id).to_list()

    # Owned projects (basic metadata)
    owned_projects_raw = await Project.find(Project.owner_id == current_user.id).to_list()
    owned_projects = [
        {"id": p.id, "title": p.title, "description": p.description, "status": p.status, "created_at": p.created_at.isoformat() if p.created_at else None}
        for p in owned_projects_raw
    ]

    export_data: Dict[str, Any] = {
        "exported_at": datetime.now(tz=timezone.utc).isoformat(),
        "profile": profile,
        "bookmarks": [{"project_id": b.project_id, "created_at": b.created_at.isoformat()} for b in bookmarks],
        "join_requests_sent": [
            {"project_id": j.project_id, "role": j.role, "message": j.message, "status": j.status, "created_at": j.created_at.isoformat()}
            for j in join_requests
        ],
        "activities": [
            {"project_id": a.project_id, "activity_type": a.activity_type, "title": a.title, "description": a.description, "created_at": a.created_at.isoformat()}
            for a in activities
        ],
        "xp_history": [
            {"event_type": x.event_type, "points": x.points, "description": x.description, "created_at": x.created_at.isoformat()}
            for x in xp_events
        ],
        "team_memberships": [
            {"project_id": t.project_id, "role": t.role, "joined_at": t.joined_at.isoformat()}
            for t in team_members
        ],
        "owned_projects": owned_projects,
        "chat_messages_sent": [
            {"project_id": c.project_id, "content": c.content, "created_at": c.created_at.isoformat()}
            for c in chat_messages
        ],
        "files_uploaded": [
            {"project_id": f.project_id, "filename": f.filename, "file_size": f.file_size, "mime_type": f.mime_type, "created_at": f.created_at.isoformat()}
            for f in uploaded_files
        ],
    }

    logger.info("Data export generated for user=%s", current_user.id)
    return export_data
