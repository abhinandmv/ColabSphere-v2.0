"""
XP (experience points) system for the ColabSphere leaderboard.
Awards points to users for completing meaningful actions on the platform.
"""
from app.db.models import User, XPEvent


XP_EVENTS: dict[str, int] = {
    "project_created": 20,
    "project_completed": 100,  # when a project's status is set to "closed"
    "joined_team": 15,
    "accepted_request": 10,    # awarded to the project owner who accepts someone
    "became_owner": 20,        # bonus for adopting a community starter project
    "file_uploaded": 5,
    "onboarding_completed": 25,
    "message_milestone_10": 5, # every 10th chat message sent
}

LEVEL_THRESHOLDS = [
    (1000, "Legend"),
    (600, "Architect"),
    (300, "Collaborator"),
    (100, "Builder"),
    (0, "Rookie"),
]


def calculate_level(xp: int) -> str:
    for threshold, level in LEVEL_THRESHOLDS:
        if xp >= threshold:
            return level
    return "Rookie"


async def award_xp(user: User, event_type: str, description: str = "") -> int:
    """
    Award XP to a user for a given event and return the points awarded.
    Saves both the updated user document and an XPEvent log entry.
    """
    points = XP_EVENTS.get(event_type, 0)
    if points == 0:
        return 0

    user.xp_points += points
    user.level = calculate_level(user.xp_points)
    await user.save()

    await XPEvent(
        user_id=user.id,
        event_type=event_type,
        points=points,
        description=description,
    ).insert()

    return points
