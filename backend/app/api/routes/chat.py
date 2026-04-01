"""
Chat routes with WebSocket support and cursor-based pagination.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from app.db.models import User, Project, TeamMember, ChatMessage
from app.api.deps import get_current_user
from app.core.xp import award_xp

router = APIRouter()


class SendMessageRequest(BaseModel):
    content: str


# ── WebSocket connection manager ───────────────────────────────────────────────

class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, list[WebSocket]] = {}

    async def connect(self, project_id: str, ws: WebSocket):
        await ws.accept()
        self.active_connections.setdefault(project_id, []).append(ws)

    def disconnect(self, project_id: str, ws: WebSocket):
        conns = self.active_connections.get(project_id, [])
        try:
            conns.remove(ws)
        except ValueError:
            pass

    async def broadcast(self, project_id: str, message: dict):
        for ws in list(self.active_connections.get(project_id, [])):
            try:
                await ws.send_json(message)
            except Exception:
                self.disconnect(project_id, ws)


manager = ConnectionManager()


# ── REST endpoints ─────────────────────────────────────────────────────────────

@router.get("/{project_id}/chat")
async def get_chat_messages(
    project_id: str,
    limit: int = Query(50, ge=1, le=200),
    before: Optional[str] = Query(None, description="Cursor: fetch messages older than this message ID"),
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    member = await TeamMember.find_one(
        TeamMember.project_id == project_id, TeamMember.user_id == current_user.id
    )
    if not member:
        raise HTTPException(status_code=403, detail="Only team members can view chat")

    query: dict = {"project_id": project_id}
    if before:
        cursor_msg = await ChatMessage.find_one(ChatMessage.id == before)
        if cursor_msg:
            query["created_at"] = {"$lt": cursor_msg.created_at}

    messages = (
        await ChatMessage.find(query)
        .sort("-created_at")
        .limit(limit)
        .to_list()
    )
    messages.reverse()

    result = []
    for msg in messages:
        sender = await User.find_one(User.id == msg.user_id)
        result.append({
            "id": msg.id,
            "project_id": msg.project_id,
            "user_id": msg.user_id,
            "content": msg.content,
            "created_at": msg.created_at,
            "user": {
                "id": sender.id if sender else msg.user_id,
                "name": sender.name if sender else "Unknown",
                "avatar": sender.avatar if sender else None,
            },
        })
    return result


@router.post("/{project_id}/chat")
async def send_chat_message(
    project_id: str,
    data: SendMessageRequest,
    current_user: User = Depends(get_current_user),
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    member = await TeamMember.find_one(
        TeamMember.project_id == project_id, TeamMember.user_id == current_user.id
    )
    if not member:
        raise HTTPException(status_code=403, detail="Only team members can send messages")

    msg = ChatMessage(project_id=project_id, user_id=current_user.id, content=data.content)
    await msg.insert()

    # XP milestone every 10 messages
    msg_count = await ChatMessage.find(ChatMessage.user_id == current_user.id).count()
    if msg_count % 10 == 0:
        await award_xp(current_user, "message_milestone_10", f"Sent {msg_count} messages")

    payload = {
        "id": msg.id,
        "project_id": msg.project_id,
        "user_id": msg.user_id,
        "content": msg.content,
        "created_at": msg.created_at.isoformat(),
        "user": {"id": current_user.id, "name": current_user.name, "avatar": current_user.avatar},
    }
    await manager.broadcast(project_id, payload)
    return payload


# ── WebSocket endpoint ─────────────────────────────────────────────────────────

@router.websocket("/{project_id}/chat/ws")
async def websocket_chat(project_id: str, websocket: WebSocket):
    """Real-time chat via WebSocket. Messages pushed here when sent via POST."""
    await manager.connect(project_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(project_id, websocket)
