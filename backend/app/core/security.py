"""
Clerk JWT verification.
Replaces the old bcrypt/python-jose auth system.
"""
import ssl
import time
import certifi
import httpx
import jwt
from jwt import PyJWKClient
from typing import Optional
from app.core.config import settings

# SSL context that trusts certifi's CA bundle (fixes macOS Python 3.13 cert issue)
_ssl_context = ssl.create_default_context(cafile=certifi.where())


# Cache JWKS client so we reuse it across requests
_jwks_client: Optional[PyJWKClient] = None
_jwks_client_created_at: float = 0
JWKS_CACHE_TTL = 3600  # 1 hour


def _get_jwks_client() -> PyJWKClient:
    """Return a cached PyJWKClient, refreshing after TTL."""
    global _jwks_client, _jwks_client_created_at
    now = time.time()
    if _jwks_client is None or (now - _jwks_client_created_at) > JWKS_CACHE_TTL:
        if not settings.CLERK_JWKS_URL:
            raise RuntimeError(
                "CLERK_JWKS_URL is not set. "
                "Add it to your .env file: "
                "CLERK_JWKS_URL=https://<your-clerk-domain>/.well-known/jwks.json"
            )
        _jwks_client = PyJWKClient(
            settings.CLERK_JWKS_URL,
            cache_jwk_set=True,
            lifespan=JWKS_CACHE_TTL,
            ssl_context=_ssl_context,
        )
        _jwks_client_created_at = now
    return _jwks_client


def verify_clerk_token(token: str) -> dict:
    """
    Verify a Clerk-issued JWT and return its payload.

    Clerk signs tokens with RS256. We fetch the JWKS from Clerk's well-known
    endpoint, find the matching public key by `kid`, and verify the signature.

    Args:
        token: Bearer token from the Authorization header

    Returns:
        Decoded JWT payload dict (contains `sub` = Clerk user ID)

    Raises:
        jwt.InvalidTokenError subclasses on verification failure
    """
    client = _get_jwks_client()
    signing_key = client.get_signing_key_from_jwt(token)
    payload = jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        options={"verify_exp": True},
    )
    return payload
