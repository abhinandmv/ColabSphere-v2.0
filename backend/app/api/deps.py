"""
FastAPI dependencies for authentication.
Uses Clerk JWT verification instead of custom JWT.
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.db.models import User
from app.core.security import verify_clerk_token
import jwt as pyjwt


# Use HTTPBearer so we accept "Bearer <token>" in the Authorization header
bearer_scheme = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> User:
    """
    Dependency to get (or auto-create) the current authenticated user.

    Verifies the Clerk JWT, extracts the Clerk user ID (`sub`),
    and looks up the matching User document in MongoDB.
    If the user doesn't exist yet (first sign-in), creates a stub profile
    that the user can fill in during onboarding.

    Args:
        credentials: Bearer token from the Authorization header

    Returns:
        User document

    Raises:
        HTTPException 401 if the token is missing or invalid
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    token = credentials.credentials
    try:
        payload = verify_clerk_token(token)
    except pyjwt.InvalidTokenError:
        raise credentials_exception
    except RuntimeError as e:
        # Misconfigured CLERK_JWKS_URL
        raise HTTPException(status_code=500, detail=str(e))

    clerk_user_id: str = payload.get("sub")
    if not clerk_user_id:
        raise credentials_exception

    # Look up existing user
    user = await User.find_one(User.clerk_user_id == clerk_user_id)
    if user is None:
        # Auto-create a stub profile on first authenticated request
        # Clerk metadata (email/name) can be passed via onboarding later
        email = payload.get("email", "")
        name = (
            payload.get("name")
            or payload.get("first_name", "")
            or email.split("@")[0]
        )
        user = User(
            clerk_user_id=clerk_user_id,
            email=email,
            name=name,
        )
        await user.insert()

    return user
