"""
Auth middleware — validates Supabase JWT tokens.

MVP: For local development, accepts a simple x-user-id header
to bypass JWT validation when no Supabase JWT secret is configured.
"""

import uuid

from fastapi import Header, HTTPException

from app.config import settings


async def get_current_user_id(
    authorization: str | None = Header(None),
    x_user_id: str | None = Header(None),
) -> uuid.UUID:
    """Extract user ID from auth token or dev header."""

    # Dev mode: accept x-user-id header directly
    if not settings.supabase_jwt_secret and x_user_id:
        try:
            return uuid.UUID(x_user_id)
        except ValueError:
            raise HTTPException(status_code=401, detail="Invalid x-user-id header")

    # Production: validate JWT
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization header")

    token = authorization.removeprefix("Bearer ")
    try:
        from jose import jwt

        payload = jwt.decode(
            token,
            settings.supabase_jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
        )
        return uuid.UUID(payload["sub"])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")
