"""
Core configuration module using pydantic-settings.
Loads environment variables and provides application settings.
"""
from typing import List, Union
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # App
    PROJECT_NAME: str = "ColabSphere API"
    API_V1_STR: str = "/api"
    ENVIRONMENT: str = "development"

    # MongoDB (Atlas or local)
    MONGODB_URL: str = "mongodb://localhost:27017"

    # Clerk authentication
    CLERK_PUBLISHABLE_KEY: str = ""
    # Full JWKS URL, e.g. https://<your-clerk-domain>/.well-known/jwks.json
    CLERK_JWKS_URL: str = ""

    # CORS
    CORS_ORIGINS: Union[str, List[str]] = "http://localhost:8080,http://localhost:5173,http://localhost:3000"
    CORS_ORIGIN_REGEX: str = r"^https?:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$"

    # Redis (for rate limiting)
    REDIS_URL: str = "redis://localhost:6379/0"

    # Upload limits
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024   # 10 MB per file
    MAX_REQUEST_BODY_SIZE: int = 512 * 1024    # 512 KB for JSON bodies

    # Chat message length cap
    MAX_CHAT_MSG_LEN: int = 4000

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        if isinstance(v, str):
            return [o.strip() for o in v.split(",")]
        return v

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
