from pydantic import BaseModel
from datetime import datetime
from .user import UserPublic


class TeamMemberResponse(BaseModel):
    user_id: str
    project_id: str
    role: str
    joined_at: datetime
    user: UserPublic
    
    class Config:
        from_attributes = True
