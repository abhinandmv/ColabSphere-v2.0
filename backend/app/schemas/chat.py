from pydantic import BaseModel, Field
from datetime import datetime
from .user import UserPublic


class ChatMessageCreate(BaseModel):
    content: str = Field(..., min_length=1)


class ChatMessageResponse(BaseModel):
    id: str
    project_id: str
    user_id: str
    user: UserPublic
    content: str
    created_at: datetime
    
    class Config:
        from_attributes = True
