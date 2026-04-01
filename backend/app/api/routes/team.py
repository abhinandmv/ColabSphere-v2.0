"""
Team member routes.
"""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from app.db.models import User, Project, TeamMember, Notification
from app.api.deps import get_current_user

router = APIRouter()


@router.get("/{project_id}/team")
async def get_team_members(project_id: str):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    members = await TeamMember.find(TeamMember.project_id == project_id).to_list()
    result = []
    for m in members:
        user = await User.find_one(User.id == m.user_id)
        result.append({
            "user_id": m.user_id,
            "project_id": m.project_id,
            "role": m.role,
            "joined_at": m.joined_at,
            "user": {
                "id": user.id if user else m.user_id,
                "name": user.name if user else "Unknown",
                "avatar": user.avatar if user else None,
                "country": user.country if user else "",
                "skills": user.skills if user else [],
                "bio": user.bio if user else "",
                "github": user.github if user else None,
                "linkedin": user.linkedin if user else None,
                "xp_points": user.xp_points if user else 0,
                "level": user.level if user else "Rookie",
            },
        })
    return result


@router.delete("/{project_id}/team/{user_id}")
async def remove_team_member(
    project_id: str,
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the project owner can remove team members")

    member = await TeamMember.find_one(
        TeamMember.project_id == project_id,
        TeamMember.user_id == user_id,
    )
    if not member:
        raise HTTPException(status_code=404, detail="Team member not found")

    if member.role != "Owner" and datetime.utcnow() - member.joined_at > timedelta(days=3):
        raise HTTPException(
            status_code=403,
            detail="Members can only be removed within 3 days of joining"
        )

    await member.delete()

    project.team_size = max(1, project.team_size - 1)
    await project.save()

    # Notify the removed user
    await Notification(
        user_id=user_id,
        type="removed_from_team",
        title="Removed from project",
        body=f"You have been removed from '{project.title}'.",
        related_id=project_id,
    ).insert()

    return {"message": "Team member removed successfully"}
