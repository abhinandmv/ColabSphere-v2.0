"""
MongoDB connection and Beanie initialization.
Replaces SQLAlchemy session management.
"""
import asyncio
import logging

import certifi
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.db.models import (
    User, Project, TeamMember, JoinRequest, ChatMessage,
    ProjectBookmark, Activity, Notification, XPEvent, ProjectFile
)


logger = logging.getLogger(__name__)

_client: AsyncIOMotorClient | None = None
_reinit_lock = asyncio.Lock()


async def init_db(mongodb_url: str):
    """Initialize MongoDB connection and Beanie ODM."""
    global _client
    _client = AsyncIOMotorClient(mongodb_url, tlsCAFile=certifi.where())
    await init_beanie(
        database=_client["colabsphere"],
        document_models=[
            User, Project, TeamMember, JoinRequest, ChatMessage,
            ProjectBookmark, Activity, Notification, XPEvent, ProjectFile
        ]
    )


async def ensure_db() -> None:
    """
    Safety net: if the shared client was closed (or never opened), restore it.

    The app's lifespan is the connection owner; nothing else should ever close
    it. But if that ever happens again, requests would 500 forever until a
    redeploy. With this guard, the very next request transparently reconnects
    instead. Cheap no-op when the client is healthy.
    """
    global _client
    if _client is not None:
        return
    async with _reinit_lock:
        if _client is not None:
            return
        from app.core.config import settings
        logger.warning("MongoDB client was closed — reconnecting (self-heal)")
        await init_db(settings.MONGODB_URL)


async def close_db():
    """Close the MongoDB connection."""
    global _client
    if _client:
        _client.close()
        _client = None
