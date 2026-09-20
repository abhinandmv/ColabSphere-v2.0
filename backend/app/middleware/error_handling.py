"""
Error-handling middleware.

Starlette's built-in catch-all error handler runs OUTSIDE the CORS middleware,
so unhandled exceptions produce 500 responses without CORS headers — browsers
then report an opaque "Failed to fetch" instead of the real error.

This middleware is registered innermost (before CORS), converts unhandled route
exceptions into the app's standard JSON error shape, and lets the CORS
middleware attach the allow-origin headers to the result.
"""
import logging

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.core.config import settings
from app.db.session import ensure_db

logger = logging.getLogger(__name__)


class CatchAllErrorsMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> JSONResponse:
        # Self-heal: if the shared Mongo client was closed by anything, the next
        # request transparently reconnects instead of 500-ing forever.
        if settings.ENVIRONMENT != "test":
            await ensure_db()
        try:
            return await call_next(request)
        except Exception:
            logger.exception("Unhandled error on %s %s", request.method, request.url.path)
            return JSONResponse(
                status_code=500,
                content={
                    "error": {
                        "message": "Internal server error",
                        "code": "SERVER_ERROR",
                        "details": {},
                    }
                },
            )
