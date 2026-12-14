"""
Firebase Admin SDK verification helpers for CardioAI.
"""

from __future__ import annotations

import logging
import os
from pathlib import Path
from typing import Any

import firebase_admin
from firebase_admin import auth as fb_auth
from firebase_admin import credentials
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

logger = logging.getLogger(__name__)

_bearer_scheme = HTTPBearer(auto_error=False)
_firebase_initialized = False


def _ensure_firebase_initialized() -> bool:
    """Initialize Firebase Admin SDK once if credentials are configured."""
    global _firebase_initialized
    if _firebase_initialized or firebase_admin._apps:
        _firebase_initialized = True
        return True

    sa_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH") or os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    if sa_path:
        resolved = Path(sa_path)
        if not resolved.is_file():
            backend_relative = Path(__file__).resolve().parents[2] / sa_path
            if backend_relative.is_file():
                resolved = backend_relative
        if resolved.is_file():
            cred = credentials.Certificate(str(resolved))
            firebase_admin.initialize_app(cred)
            _firebase_initialized = True
            return True

    logger.warning(
        "Firebase Admin SDK not initialized: set FIREBASE_SERVICE_ACCOUNT_PATH in .env."
    )
    return False


async def get_current_firebase_user(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme),
) -> dict[str, Any]:
    """
    FastAPI dependency that verifies a Firebase ID token from the Authorization: Bearer header.
    """
    if not creds or not creds.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not _ensure_firebase_initialized():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Firebase Admin SDK is not configured on the server.",
        )

    try:
        decoded = fb_auth.verify_id_token(creds.credentials)
        return decoded
    except Exception as exc:
        logger.warning("Firebase token verification failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

