"""
Beanie Document models for MongoDB.
Replaces SQLAlchemy ORM models.
"""
from beanie import Document, Indexed
from pydantic import Field, ConfigDict, model_validator
from typing import Optional, List, Annotated, Any
from datetime import datetime
import uuid


def new_id() -> str:
    return str(uuid.uuid4())


class User(Document):
    id: str = Field(default_factory=new_id)
    clerk_user_id: Annotated[str, Indexed(unique=True)] = ""
    email: str = ""
    name: str = ""
    avatar: Optional[str] = None
    country: str = ""
    timezone: str = ""
    skills: List[str] = []
    interests: List[str] = []
    bio: str = ""
    github: Optional[str] = None
    linkedin: Optional[str] = None
    onboarding_completed: bool = False
    terms_accepted_at: Optional[datetime] = None
    privacy_accepted_at: Optional[datetime] = None
    xp_points: int = 0
    level: str = "Rookie"
    # Transparent system account ("ColabSphere Community") that owns starter projects
    is_ghost: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    deletion_requested_at: Optional[datetime] = None

    class Settings:
        name = "users"

    model_config = ConfigDict(populate_by_name=True)

    @model_validator(mode="before")
    @classmethod
    def _coerce_null_strings(cls, data: Any) -> Any:
        if isinstance(data, dict):
            _str_defaults: dict[str, str] = {
                "clerk_user_id": "", "email": "", "name": "",
                "country": "", "timezone": "", "bio": "", "level": "Rookie",
            }
            for field, default in _str_defaults.items():
                if data.get(field) is None:
                    data[field] = default
        return data


class Project(Document):
    id: str = Field(default_factory=new_id)
    title: str
    description: str
    owner_id: str  # User.id
    tech_stack: List[str] = []
    roles_needed: List[str] = []
    difficulty: str = "beginner"
    duration: str = ""
    max_team_size: int = 5
    team_size: int = 1
    status: str = "open"
    is_beginner_friendly: bool = False
    # Community starter project owned by the ghost account until adopted
    is_seed: bool = False
    github_url: Optional[str] = None
    figma_url: Optional[str] = None
    docs_url: Optional[str] = None
    notion_url: Optional[str] = None
    linear_url: Optional[str] = None
    vercel_url: Optional[str] = None
    trello_url: Optional[str] = None
    slack_url: Optional[str] = None
    discord_url: Optional[str] = None
    jira_url: Optional[str] = None
    custom_links: List[dict] = []
    deletion_requested_by: Optional[str] = None   # user_id of owner who requested deletion
    deletion_votes: List[str] = []                 # user_ids who approved deletion
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "projects"

    model_config = ConfigDict(populate_by_name=True)


class TeamMember(Document):
    id: str = Field(default_factory=new_id)
    user_id: str
    project_id: str
    role: str = ""
    joined_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "team_members"

    model_config = ConfigDict(populate_by_name=True)


class JoinRequest(Document):
    id: str = Field(default_factory=new_id)
    user_id: str
    project_id: str
    role: str = ""
    message: str = ""
    status: str = "pending"  # pending | accepted | rejected
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "join_requests"

    model_config = ConfigDict(populate_by_name=True)


class ChatMessage(Document):
    id: str = Field(default_factory=new_id)
    project_id: str
    user_id: str
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "chat_messages"

    model_config = ConfigDict(populate_by_name=True)


class ProjectBookmark(Document):
    id: str = Field(default_factory=new_id)
    user_id: str
    project_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "project_bookmarks"

    model_config = ConfigDict(populate_by_name=True)


class Activity(Document):
    id: str = Field(default_factory=new_id)
    user_id: str
    project_id: Optional[str] = None
    activity_type: str = "general"
    title: str = ""
    description: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "activities"

    model_config = ConfigDict(populate_by_name=True)


class Notification(Document):
    id: str = Field(default_factory=new_id)
    user_id: str
    type: str  # join_request_received | join_request_accepted | join_request_rejected | removed_from_team | project_closed
    title: str
    body: str
    is_read: bool = False
    related_id: Optional[str] = None  # project_id or join_request_id
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "notifications"

    model_config = ConfigDict(populate_by_name=True)


class ProjectFile(Document):
    id: str = Field(default_factory=new_id)
    project_id: str
    uploader_id: str
    filename: str
    file_path: str
    file_size: int = 0
    mime_type: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "project_files"

    model_config = ConfigDict(populate_by_name=True)


class XPEvent(Document):
    id: str = Field(default_factory=new_id)
    user_id: str
    event_type: str
    points: int
    description: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "xp_events"

    model_config = ConfigDict(populate_by_name=True)
