"""
FastAPI router — Multilingual Medical & Project-Support AI Assistant.

Routes:
  GET  /api/assistant/languages   → List supported languages
  POST /api/assistant/chat        → Generate educational medical/project response
  GET  /api/assistant/preference  → Get authenticated user's preferred language
  PUT  /api/assistant/preference  → Save authenticated user's preferred language
"""

from __future__ import annotations

import sqlite3
import os
from pathlib import Path
from typing import Annotated, Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field

from app.security.firebase_auth import get_current_firebase_user
from app.services.assistant_kb import SUPPORTED_LANGUAGES
from app.services.assistant_service import check_rate_limit, generate_assistant_reply

router = APIRouter(prefix="/assistant", tags=["Assistant"])

_DB_PATH = Path(
    os.getenv(
        "DATABASE_PATH",
        str(Path(__file__).resolve().parents[2] / "uploads" / "users.db")
    )
)
_DB_PATH.parent.mkdir(parents=True, exist_ok=True)


def _ensure_pref_column() -> sqlite3.Connection:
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
            preferred_language TEXT DEFAULT 'en',
            created_at REAL,
            last_login REAL
        )
        """
    )
    cols = {r["name"] for r in conn.execute("PRAGMA table_info(users)").fetchall()}
    if "preferred_language" not in cols:
        conn.execute("ALTER TABLE users ADD COLUMN preferred_language TEXT DEFAULT 'en'")
    conn.commit()
    return conn


class ChatMessageItem(BaseModel):
    sender: str = Field(..., pattern="^(user|bot)$")
    text: str = Field(..., max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    language: str = Field(default="en", max_length=10)
    history: list[ChatMessageItem] = Field(default_factory=list, max_length=20)


class ChatResponse(BaseModel):
    reply: str
    language: str
    rtl: bool
    emergency: bool
    sources: list[str]


class LanguagePreferenceRequest(BaseModel):
    language: str = Field(..., min_length=2, max_length=10)


class LanguagePreferenceResponse(BaseModel):
    language: str


@router.get("/languages", summary="List supported assistant languages")
async def list_languages() -> dict[str, Any]:
    return {
        "default": "en",
        "languages": [
            {"code": code, **info} for code, info in SUPPORTED_LANGUAGES.items()
        ],
    }


@router.post("/chat", response_model=ChatResponse, summary="Ask the CardioAI Assistant")
async def chat(req: ChatRequest, request: Request) -> ChatResponse:
    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please wait a moment before sending another message.",
        )

    lang = req.language if req.language in SUPPORTED_LANGUAGES else "en"
    history_dicts = [{"sender": h.sender, "text": h.text} for h in req.history]
    result = await generate_assistant_reply(
        message=req.message.strip(),
        language=lang,
        history=history_dicts,
    )
    return ChatResponse(**result)


@router.get(
    "/preference",
    response_model=LanguagePreferenceResponse,
    summary="Get saved assistant language preference",
)
async def get_preference(
    decoded: Annotated[dict[str, Any], Depends(get_current_firebase_user)],
) -> LanguagePreferenceResponse:
    uid = decoded["uid"]
    with _ensure_pref_column() as conn:
        row = conn.execute(
            "SELECT preferred_language FROM users WHERE uid = ?", (uid,)
        ).fetchone()
    lang = row["preferred_language"] if row and row["preferred_language"] in SUPPORTED_LANGUAGES else "en"
    return LanguagePreferenceResponse(language=lang)


@router.put(
    "/preference",
    response_model=LanguagePreferenceResponse,
    summary="Save assistant language preference",
)
async def save_preference(
    payload: LanguagePreferenceRequest,
    decoded: Annotated[dict[str, Any], Depends(get_current_firebase_user)],
) -> LanguagePreferenceResponse:
    if payload.language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported language code: {payload.language}",
        )
    uid = decoded["uid"]
    with _ensure_pref_column() as conn:
        conn.execute(
            "UPDATE users SET preferred_language = ? WHERE uid = ?",
            (payload.language, uid),
        )
        conn.commit()
    return LanguagePreferenceResponse(language=payload.language)

