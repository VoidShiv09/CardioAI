"""
FastAPI router — Firebase Authentication & Safe User Profile Storage.

Routes:
  POST /api/auth/session  → Verify Firebase ID token & upsert safe user profile
  GET  /api/auth/me       → Return current authenticated user profile
  PUT  /api/auth/profile  → Update optional personal info for current authenticated user
"""

from __future__ import annotations

import logging
import os
import re
import sqlite3
import time
from pathlib import Path
from typing import Annotated, Any, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, field_validator

from app.security.firebase_auth import get_current_firebase_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Auth"])

# ---------------------------------------------------------------------------
# Safe SQLite User Profile Store (no passwords, no OTPs)
# ---------------------------------------------------------------------------
_DB_PATH = Path(
    os.getenv(
        "DATABASE_PATH",
        str(Path(__file__).resolve().parents[2] / "uploads" / "users.db")
    )
)
_DB_PATH.parent.mkdir(parents=True, exist_ok=True)

_OPTIONAL_COLUMNS = {
    "photo_url": "TEXT",
    "city": "TEXT",
    "state": "TEXT",
    "mobile_number": "TEXT",
    "date_of_birth": "TEXT",
    "gender": "TEXT",
}


def _get_db() -> sqlite3.Connection:
    _DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(_DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            uid TEXT PRIMARY KEY,
            email TEXT,
            phone TEXT,
            name TEXT,
            provider TEXT,
            email_verified INTEGER DEFAULT 0,
            photo_url TEXT,
            city TEXT,
            state TEXT,
            mobile_number TEXT,
            date_of_birth TEXT,
            gender TEXT,
            created_at REAL,
            last_login REAL
        )
        """
    )
    existing_cols = {
        row["name"] for row in conn.execute("PRAGMA table_info(users)").fetchall()
    }
    for col_name, col_type in _OPTIONAL_COLUMNS.items():
        if col_name not in existing_cols:
            conn.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
    conn.commit()
    return conn


def _row_to_profile(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "uid": row["uid"],
        "email": row["email"],
        "phone": row["phone"],
        "name": row["name"] or "User",
        "provider": row["provider"] or "google.com",
        "email_verified": bool(row["email_verified"]),
        "photo_url": row["photo_url"],
        "city": row["city"] or "",
        "state": row["state"] or "",
        "mobile_number": row["mobile_number"] or "",
        "date_of_birth": row["date_of_birth"] or "",
        "gender": row["gender"] or "",
    }


def _upsert_user(decoded_token: dict[str, Any]) -> dict[str, Any]:
    uid = decoded_token["uid"]
    email = decoded_token.get("email")
    phone = decoded_token.get("phone_number")
    name = decoded_token.get("name") or (email.split("@")[0] if email else phone) or "User"
    photo_url = decoded_token.get("picture")
    provider = decoded_token.get("firebase", {}).get("sign_in_provider", "google.com")
    email_verified = 1 if decoded_token.get("email_verified") else 0
    now = time.time()

    with _get_db() as conn:
        existing = conn.execute("SELECT created_at FROM users WHERE uid = ?", (uid,)).fetchone()
        created_at = existing["created_at"] if existing else now
        conn.execute(
            """
            INSERT INTO users (uid, email, phone, name, provider, email_verified, photo_url, created_at, last_login)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(uid) DO UPDATE SET
                email = excluded.email,
                phone = COALESCE(excluded.phone, users.phone),
                name = excluded.name,
                provider = excluded.provider,
                email_verified = excluded.email_verified,
                photo_url = COALESCE(excluded.photo_url, users.photo_url),
                last_login = excluded.last_login
            """,
            (uid, email, phone, name, provider, email_verified, photo_url, created_at, now),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE uid = ?", (uid,)).fetchone()

    return _row_to_profile(row)


class UserProfileResponse(BaseModel):
    uid: str
    email: Optional[str] = None
    phone: Optional[str] = None
    name: str
    provider: str
    email_verified: bool = False
    photo_url: Optional[str] = None
    city: str = ""
    state: str = ""
    mobile_number: str = ""
    date_of_birth: str = ""
    gender: str = ""


class ProfileUpdateRequest(BaseModel):
    city: Optional[str] = Field(default="", max_length=100)
    state: Optional[str] = Field(default="", max_length=100)
    mobile_number: Optional[str] = Field(default="", max_length=20)
    date_of_birth: Optional[str] = Field(default="", max_length=20)
    gender: Optional[str] = Field(default="", max_length=30)

    @field_validator("mobile_number")
    @classmethod
    def validate_mobile(cls, v: Optional[str]) -> str:
        val = (v or "").strip()
        if not val:
            return ""
        digits = re.sub(r"\D", "", val)
        if len(digits) < 7 or len(digits) > 15:
            raise ValueError("Mobile number must contain between 7 and 15 digits.")
        return val

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, v: Optional[str]) -> str:
        val = (v or "").strip()
        if not val:
            return ""
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", val):
            raise ValueError("Date of birth must be in YYYY-MM-DD format.")
        return val


@router.post(
    "/session",
    response_model=UserProfileResponse,
    summary="Sync Firebase authenticated session",
)
async def sync_session(
    decoded: Annotated[dict[str, Any], Depends(get_current_firebase_user)],
) -> UserProfileResponse:
    profile = _upsert_user(decoded)
    return UserProfileResponse(**profile)


@router.get(
    "/me",
    response_model=UserProfileResponse,
    summary="Get current authenticated user profile",
)
async def get_me(
    decoded: Annotated[dict[str, Any], Depends(get_current_firebase_user)],
) -> UserProfileResponse:
    profile = _upsert_user(decoded)
    return UserProfileResponse(**profile)


@router.put(
    "/profile",
    response_model=UserProfileResponse,
    summary="Update optional personal information for current user",
)
async def update_profile(
    payload: ProfileUpdateRequest,
    decoded: Annotated[dict[str, Any], Depends(get_current_firebase_user)],
) -> UserProfileResponse:
    _upsert_user(decoded)
    uid = decoded["uid"]

    with _get_db() as conn:
        conn.execute(
            """
            UPDATE users
            SET city = ?, state = ?, mobile_number = ?, date_of_birth = ?, gender = ?
            WHERE uid = ?
            """,
            (
                (payload.city or "").strip(),
                (payload.state or "").strip(),
                (payload.mobile_number or "").strip(),
                (payload.date_of_birth or "").strip(),
                (payload.gender or "").strip(),
                uid,
            ),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE uid = ?", (uid,)).fetchone()

    return UserProfileResponse(**_row_to_profile(row))
