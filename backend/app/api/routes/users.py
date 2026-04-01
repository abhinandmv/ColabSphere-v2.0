"""
User routes for profile management.
"""
from fastapi import APIRouter, HTTPException, status, Depends
from app.db.models import User
from app.api.deps import get_current_user
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

router = APIRouter()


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
    name: Optional[str] = None
    avatar: Optional[str] = None
    country: Optional[str] = None
    timezone: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    bio: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    onboarding_completed: Optional[bool] = None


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
        xp_points=user.xp_points,
        level=user.level,
        created_at=user.created_at,
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return _to_response(current_user)


@router.put("/me", response_model=UserResponse)
async def update_current_user_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
):
    from app.core.xp import award_xp

    update_data = user_update.model_dump(exclude_unset=True)

    # Award XP for completing onboarding
    was_onboarded = current_user.onboarding_completed
    for field, value in update_data.items():
        setattr(current_user, field, value)

    if not was_onboarded and current_user.onboarding_completed:
        await award_xp(current_user, "onboarding_completed", "Completed profile onboarding")
    else:
        await current_user.save()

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
