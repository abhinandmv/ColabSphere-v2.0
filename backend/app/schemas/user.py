from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import datetime


class UserBase(BaseModel):
    email: EmailStr
    name: str
    country: str
    timezone: str


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)


class UserUpdate(BaseModel):
    name: Optional[str] = None
    avatar: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    bio: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    onboarding_completed: Optional[bool] = None


class UserResponse(UserBase):
    id: str
    avatar: Optional[str]
    skills: List[str]
    interests: List[str]
    bio: str
    github: Optional[str]
    linkedin: Optional[str]
    onboarding_completed: bool = False
    created_at: datetime
    
    @field_validator("onboarding_completed", mode="before")
    @classmethod
    def set_default_onboarding(cls, v):
        return v or False
        
    class Config:
        from_attributes = True


class UserPublic(BaseModel):
    id: str
    name: str
    avatar: Optional[str]
    country: str
    skills: List[str]
    interests: List[str]
    bio: str
    github: Optional[str]
    linkedin: Optional[str]
    
    class Config:
        from_attributes = True
