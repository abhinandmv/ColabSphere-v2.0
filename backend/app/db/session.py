"""
MongoDB connection and Beanie initialization.
Replaces SQLAlchemy session management.
"""
import certifi
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.db.models import (
    User, Project, TeamMember, JoinRequest, ChatMessage,
    ProjectBookmark, Activity, Notification, XPEvent, ProjectFile
)


_client: AsyncIOMotorClient | None = None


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


async def close_db():
    """Close the MongoDB connection."""
    global _client
    if _client:
        _client.close()
        _client = None
