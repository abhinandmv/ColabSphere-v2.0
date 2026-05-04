"""
Notifications routes.
"""
import logging
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from app.db.models import User, Notification
from app.api.deps import get_current_user
from app.core.rate_limit import limiter

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("")
async def get_notifications(
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
):
    notifications = (
        await Notification.find(Notification.user_id == current_user.id)
        .sort("-created_at")
        .limit(limit)
        .to_list()
    )
    return [
        {
            "id": n.id,
            "type": n.type,
            "title": n.title,
            "body": n.body,
            "is_read": n.is_read,
            "related_id": n.related_id,
            "created_at": n.created_at,
        }
        for n in notifications
    ]


@router.get("/unread-count")
async def get_unread_count(current_user: User = Depends(get_current_user)):
    count = await Notification.find(
        Notification.user_id == current_user.id,
        Notification.is_read == False,  # noqa: E712
    ).count()
    return {"count": count}


@router.put("/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
):
    notification = await Notification.find_one(Notification.id == notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    # Enforce ownership — prevent horizontal privilege escalation
    if notification.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your notification")
    notification.is_read = True
    await notification.save()
    return {"message": "Marked as read"}


@router.put("/read-all")
@limiter.limit("10/minute")
async def mark_all_read(
    request: Request,
    current_user: User = Depends(get_current_user),
):
    unread = await Notification.find(
        Notification.user_id == current_user.id,
        Notification.is_read == False,  # noqa: E712
    ).to_list()
    for n in unread:
        n.is_read = True
        await n.save()
    return {"message": f"Marked {len(unread)} notifications as read"}
