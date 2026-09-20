"""FastAPI application entry point."""
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.rate_limit import limiter, is_test_env
from app.core.exceptions import (
    ColabSphereException,
    ValidationError,
    AuthenticationError,
    AuthorizationError,
    NotFoundError,
    ConflictError,
)
from app.db.session import init_db, close_db
from app.middleware.security_headers import SecurityHeadersMiddleware
from app.middleware.error_handling import CatchAllErrorsMiddleware
from app.api.routes import (
    users, projects, join_requests, team, chat,
    dashboard, bookmarks, activity, files, notifications, leaderboard,
)
from app.api.routes.health import router as health_router
from app.core.logging import setup_logging, get_logger

setup_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db(settings.MONGODB_URL)
    await chat.manager.startup()
    logger.info("Connected to MongoDB | CORS origins: %s", settings.cors_origins_list)

    # Community starter projects: make sure they exist on every boot.
    # Idempotent — creates missing starters, refreshes unclaimed ones, and
    # never touches projects already adopted by a real user.
    # Runs as a detached background task so startup (and request serving) is
    # never blocked or affected by seeding — worst case the starters appear a
    # few seconds late.
    if settings.ENVIRONMENT != "test":
        async def _seed_starters() -> None:
            try:
                from scripts.seed_projects import seed_all
                await seed_all(log=logger.info)
            except Exception:
                logger.exception("Starter-project seeding failed (non-fatal)")

        asyncio.create_task(_seed_starters())

    yield
    await chat.manager.shutdown()
    await close_db()


app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan,
    # Disable the auto-generated docs in production to reduce attack surface
    docs_url="/docs" if settings.ENVIRONMENT != "production" else None,
    redoc_url="/redoc" if settings.ENVIRONMENT != "production" else None,
    openapi_url="/openapi.json" if settings.ENVIRONMENT != "production" else None,
)

app.state.limiter = limiter
if not is_test_env:
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Innermost: convert unhandled route exceptions to JSON 500s BEFORE the CORS
# middleware sees them, so error responses still carry CORS headers (browsers
# show the real error instead of an opaque "Failed to fetch").
app.add_middleware(CatchAllErrorsMiddleware)

# CORS must be inner so SecurityHeadersMiddleware wraps ALL responses (including preflight)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"],
    expose_headers=["X-Total-Count"],
    max_age=600,
)

# Security headers on every response (added last = outermost wrapper, covers preflight too)
app.add_middleware(SecurityHeadersMiddleware)

# Routers
_p = settings.API_V1_STR
app.include_router(health_router, prefix="/health", tags=["health"])
app.include_router(users.router,         prefix=f"{_p}/users",         tags=["users"])
app.include_router(projects.router,      prefix=f"{_p}/projects",      tags=["projects"])
app.include_router(join_requests.router, prefix=f"{_p}/join-requests", tags=["join-requests"])
app.include_router(team.router,          prefix=f"{_p}/projects",      tags=["team"])
app.include_router(chat.router,          prefix=f"{_p}/projects",      tags=["chat"])
app.include_router(dashboard.router,     prefix=f"{_p}/dashboard",     tags=["dashboard"])
app.include_router(bookmarks.router,     prefix=f"{_p}/bookmarks",     tags=["bookmarks"])
app.include_router(activity.router,      prefix=f"{_p}/activity",      tags=["activity"])
app.include_router(files.router,         prefix=f"{_p}",               tags=["files"])
app.include_router(notifications.router, prefix=f"{_p}/notifications", tags=["notifications"])
app.include_router(leaderboard.router,   prefix=f"{_p}/leaderboard",   tags=["leaderboard"])


# Exception handlers
@app.exception_handler(ColabSphereException)
async def colabsphere_exception_handler(request: Request, exc: ColabSphereException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}}
    )


@app.exception_handler(ValidationError)
async def validation_error_handler(request: Request, exc: ValidationError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}}
    )


@app.exception_handler(AuthenticationError)
async def authentication_error_handler(request: Request, exc: AuthenticationError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}}
    )


@app.exception_handler(AuthorizationError)
async def authorization_error_handler(request: Request, exc: AuthorizationError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}}
    )


@app.exception_handler(NotFoundError)
async def not_found_error_handler(request: Request, exc: NotFoundError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}}
    )


@app.exception_handler(ConflictError)
async def conflict_error_handler(request: Request, exc: ConflictError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.message, "code": exc.code, "details": exc.details}}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"error": {"message": "Internal server error", "code": "SERVER_ERROR", "details": {}}}
    )