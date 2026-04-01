from pydantic import BaseModel
from datetime import datetime
from enum import Enum
from .user import UserPublic


class RequestStatusEnum(str, Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"


class JoinRequestCreate(BaseModel):
    role: str
    message: str = ""


class JoinRequestResponse(BaseModel):
    id: str
    project_id: str
    user_id: str
    user: UserPublic
    role: str
    message: str
    status: RequestStatusEnum
    created_at: datetime
    
    class Config:
        from_attributes = True
