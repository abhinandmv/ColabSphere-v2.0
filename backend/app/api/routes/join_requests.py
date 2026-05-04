"""
Join request routes — accept / reject / list my requests.
"""
import logging
from fastapi import APIRouter, Depends, HTTPException, Request
from app.db.models import User, Project, JoinRequest, TeamMember, Notification, Activity
from app.api.deps import get_current_user
from app.core.xp import award_xp
from app.core.rate_limit import limiter

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/my-requests")
async def get_my_requests(current_user: User = Depends(get_current_user)):
    requests = await JoinRequest.find(JoinRequest.user_id == current_user.id).to_list()
    result = []
    for req in requests:
        project = await Project.find_one(Project.id == req.project_id)
        result.append({
            "id": req.id,
            "project_id": req.project_id,
            "project_title": project.title if project else "",
            "role": req.role,
            "message": req.message,
            "status": req.status,
            "created_at": req.created_at,
        })
    return result


@router.put("/{request_id}/accept")
@limiter.limit("20/minute")
async def accept_join_request(
    request: Request,
    request_id: str,
    current_user: User = Depends(get_current_user),
):
    join_request = await JoinRequest.find_one(JoinRequest.id == request_id)
    if not join_request:
        raise HTTPException(status_code=404, detail="Join request not found")

    project = await Project.find_one(Project.id == join_request.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the project owner can accept join requests")

    join_request.status = "accepted"
    await join_request.save()

    # Add to team
    await TeamMember(
        user_id=join_request.user_id,
        project_id=join_request.project_id,
        role=join_request.role,
    ).insert()

    # Update project team_size
    project.team_size += 1
    if project.team_size >= project.max_team_size:
        project.status = "closed"
    await project.save()

    # Log activity
    applicant = await User.find_one(User.id == join_request.user_id)
    await Activity(
        user_id=join_request.user_id,
        project_id=project.id,
        activity_type="user_joined",
        title="Joined a project",
        description=f"A new member joined '{project.title}' as {join_request.role}",
    ).insert()

    # Award XP — to the applicant for joining, and to the owner for accepting
    if applicant:
        await award_xp(applicant, "joined_team", f"Joined '{project.title}'")
    await award_xp(current_user, "accepted_request", f"Accepted a member into '{project.title}'")

    # Notify the applicant
    await Notification(
        user_id=join_request.user_id,
        type="join_request_accepted",
        title="Join request accepted! 🎉",
        body=f"You've been accepted into '{project.title}' as {join_request.role}.",
        related_id=project.id,
    ).insert()

    logger.info("Join request accepted: request=%s project=%s", request_id, project.id)
    return {"message": "Join request accepted", "request_id": join_request.id}


@router.put("/{request_id}/reject")
@limiter.limit("20/minute")
async def reject_join_request(
    request: Request,
    request_id: str,
    current_user: User = Depends(get_current_user),
):
    join_request = await JoinRequest.find_one(JoinRequest.id == request_id)
    if not join_request:
        raise HTTPException(status_code=404, detail="Join request not found")

    project = await Project.find_one(Project.id == join_request.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the project owner can reject join requests")

    join_request.status = "rejected"
    await join_request.save()

    # Notify the applicant
    await Notification(
        user_id=join_request.user_id,
        type="join_request_rejected",
        title="Join request declined",
        body=f"Your request to join '{project.title}' was not accepted this time.",
        related_id=project.id,
    ).insert()

    return {"message": "Join request rejected", "request_id": join_request.id}
