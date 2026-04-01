"""
Activity feed routes.
"""
from fastapi import APIRouter, Depends, Query
from app.db.models import User, Activity
from app.api.deps import get_current_user

router = APIRouter()


@router.get("")
async def get_activity_feed(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
):
    activities = (
        await Activity.find(Activity.user_id == current_user.id)
        .sort("-created_at")
        .skip(offset)
        .limit(limit)
        .to_list()
    )
    return [
        {
            "id": a.id,
            "activity_type": a.activity_type,
            "type": a.activity_type,
            "title": a.title,
            "description": a.description,
            "project_id": a.project_id,
            "user_id": a.user_id,
            "user_name": current_user.name,
            "created_at": a.created_at,
        }
        for a in activities
    ]
