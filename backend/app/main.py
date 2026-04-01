"""
FastAPI application entry point.
"""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.core.exceptions import (
    ColabSphereException,
    ValidationError,
    AuthenticationError,
    AuthorizationError,
    NotFoundError,
    ConflictError,
)
from app.db.session import init_db, close_db
from app.api.routes import (
    users, projects, join_requests, team, chat,
    dashboard, bookmarks, activity, notifications, leaderboard,
)


# Rate limiter
is_test_env = settings.ENVIRONMENT == "test" or os.getenv("ENVIRONMENT") == "test"
limiter = Limiter(key_func=get_remote_address, enabled=not is_test_env)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db(settings.MONGODB_URL)
    print(f"Connected to MongoDB | CORS origins: {settings.CORS_ORIGINS}")
    yield
    await close_db()


app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

app.state.limiter = limiter
if not is_test_env:
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
_p = settings.API_V1_STR
app.include_router(users.router,         prefix=f"{_p}/users",         tags=["users"])
app.include_router(projects.router,      prefix=f"{_p}/projects",      tags=["projects"])
app.include_router(join_requests.router, prefix=f"{_p}/join-requests", tags=["join-requests"])
app.include_router(team.router,          prefix=f"{_p}/projects",      tags=["team"])
app.include_router(chat.router,          prefix=f"{_p}/projects",      tags=["chat"])
app.include_router(dashboard.router,     prefix=f"{_p}/dashboard",     tags=["dashboard"])
app.include_router(bookmarks.router,     prefix=f"{_p}/bookmarks",     tags=["bookmarks"])
app.include_router(activity.router,      prefix=f"{_p}/activity",      tags=["activity"])
app.include_router(notifications.router, prefix=f"{_p}/notifications", tags=["notifications"])
app.include_router(leaderboard.router,   prefix=f"{_p}/leaderboard",   tags=["leaderboard"])


# Exception handlers
@app.exception_handler(ColabSphereException)
async def colabsphere_exception_handler(request: Request, exc: ColabSphereException):
    return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}})


@app.exception_handler(ValidationError)
async def validation_error_handler(request: Request, exc: ValidationError):
    return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}})


@app.exception_handler(AuthenticationError)
async def authentication_error_handler(request: Request, exc: AuthenticationError):
    return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}})


@app.exception_handler(AuthorizationError)
async def authorization_error_handler(request: Request, exc: AuthorizationError):
    return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}})


@app.exception_handler(NotFoundError)
async def not_found_error_handler(request: Request, exc: NotFoundError):
    return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}})


@app.exception_handler(ConflictError)
async def conflict_error_handler(request: Request, exc: ConflictError):
    return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}})


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    print(f"Unexpected error: {exc}")
    return JSONResponse(status_code=500, content={"error": {"message": "Internal server error", "code": "SERVER_ERROR", "details": {}}})


@app.get("/health")
def health_check():
    return {"status": "healthy"}
