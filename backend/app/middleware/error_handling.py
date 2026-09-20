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

logger = logging.getLogger(__name__)


class CatchAllErrorsMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> JSONResponse:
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
