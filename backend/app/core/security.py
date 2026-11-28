import hashlib
import hmac
import secrets
from datetime import UTC, datetime, timedelta
from uuid import UUID

import jwt
from fastapi import Header, HTTPException, status

from app.core.config import get_settings


def create_interview_token() -> tuple[str, str]:
    token = secrets.token_urlsafe(32)
    return token, hash_token(token)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def token_matches(token: str, digest: str) -> bool:
    return hmac.compare_digest(hash_token(token), digest)


def create_reviewer_token() -> str:
    settings = get_settings()
    now = datetime.now(UTC)
    return jwt.encode({"sub": "reviewer", "iat": now, "exp": now + timedelta(hours=8)}, settings.secret_key, algorithm="HS256")


def require_reviewer(authorization: str | None = Header(default=None)) -> None:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Reviewer authentication required")
    try:
        payload = jwt.decode(authorization[7:], get_settings().secret_key, algorithms=["HS256"])
        if payload.get("sub") != "reviewer":
            raise ValueError
    except Exception as exc:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid reviewer token") from exc


def candidate_token(authorization: str | None = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Interview token required")
    return authorization[7:]

