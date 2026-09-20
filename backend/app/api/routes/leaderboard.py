"""
Leaderboard routes — ranked users by XP with period filtering.
"""
from fastapi import APIRouter, Query
from datetime import datetime, timedelta
from app.db.models import User, XPEvent

router = APIRouter()

PERIOD_DAYS = {"weekly": 7, "monthly": 30, "all": None}


@router.get("")
async def get_leaderboard(
    period: str = Query("all", pattern="^(all|weekly|monthly)$"),
    limit: int = Query(50, ge=1, le=100),
):
    """
    Return the top users ranked by XP.

    - `period=all`     — total XP accumulated ever
    - `period=weekly`  — XP earned in the last 7 days
    - `period=monthly` — XP earned in the last 30 days
    """
    days = PERIOD_DAYS.get(period)

    if days is None:
        # All-time: just sort users by xp_points.
        # Exclude the transparent community account (owns starter projects, never ranks).
        users = (
            await User.find({"is_ghost": {"$ne": True}})
            .sort("-xp_points")
            .limit(limit)
            .to_list()
        )
        entries = [
            {
                "rank": idx + 1,
                "user_id": u.id,
                "name": u.name,
                "avatar": u.avatar,
                "country": u.country,
                "xp_points": u.xp_points,
                "level": u.level,
            }
            for idx, u in enumerate(users)
        ]
    else:
        # Period-based: aggregate XP events in the window
        since = datetime.utcnow() - timedelta(days=days)
        events = await XPEvent.find(XPEvent.created_at >= since).to_list()

        # Sum points per user
        xp_by_user: dict[str, int] = {}
        for event in events:
            xp_by_user[event.user_id] = xp_by_user.get(event.user_id, 0) + event.points

        if not xp_by_user:
            return []

        # Fetch user profiles for the winners
        sorted_users = sorted(xp_by_user.items(), key=lambda x: x[1], reverse=True)[:limit]
        entries = []
        for rank, (user_id, xp) in enumerate(sorted_users, start=1):
            user = await User.find_one(User.id == user_id)
            if user:
                entries.append({
                    "rank": rank,
                    "user_id": user.id,
                    "name": user.name,
                    "avatar": user.avatar,
                    "country": user.country,
                    "xp_points": xp,
                    "level": user.level,
                })

    return entries
