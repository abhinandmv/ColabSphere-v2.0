"""
User routes for profile management.
"""
import logging
from fastapi import APIRouter, HTTPException, Request, status, Depends
from app.db.models import User
from app.api.deps import get_current_user
from app.core.rate_limit import limiter
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime, timezone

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
