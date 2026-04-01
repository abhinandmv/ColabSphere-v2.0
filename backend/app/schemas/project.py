from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class DifficultyEnum(str, Enum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"


class ProjectStatusEnum(str, Enum):
    open = "open"
    closed = "closed"


class ProjectBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    tech_stack: List[str] = []
    roles_needed: List[str] = Field(..., min_items=1)
    difficulty: DifficultyEnum
    duration: str
    max_team_size: int = Field(..., ge=2, le=20)
    is_beginner_friendly: bool = False
    github_url: Optional[str] = None
    figma_url: Optional[str] = None
    docs_url: Optional[str] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    tech_stack: Optional[List[str]] = None
    roles_needed: Optional[List[str]] = None
    difficulty: Optional[DifficultyEnum] = None
    duration: Optional[str] = None
    max_team_size: Optional[int] = Field(None, ge=2, le=20)
    is_beginner_friendly: Optional[bool] = None
    status: Optional[ProjectStatusEnum] = None
    github_url: Optional[str] = None
    figma_url: Optional[str] = None
    docs_url: Optional[str] = None


class ProjectOwner(BaseModel):
    name: str
    avatar: Optional[str]
    country: str
    
    class Config:
        from_attributes = True


class ProjectResponse(ProjectBase):
    id: str
    owner_id: str
    owner: ProjectOwner
    team_size: int
    status: ProjectStatusEnum
    created_at: datetime
    
    class Config:
        from_attributes = True
