"""Health check endpoints for monitoring and load balancers."""
from fastapi import APIRouter, status
from pydantic import BaseModel

from app.core.config import settings

router = APIRouter()


class HealthResponse(BaseModel):
    status: str
    environment: str
    version: str = "1.0.0"


@router.get("/health", response_model=HealthResponse, tags=["health"])
async def health_check():
    """Basic health check endpoint for load balancers and monitoring."""
    return HealthResponse(
        status="healthy",
        environment=settings.ENVIRONMENT,
    )


@router.get("/health/ready", response_model=HealthResponse, tags=["health"])
async def readiness_check():
    """Readiness check (can be extended to verify DB/Redis connectivity)."""
    return HealthResponse(
        status="ready",
        environment=settings.ENVIRONMENT,
    )