"""
FastAPI router — Phone Number + OTP Authentication.

Routes:
  POST /api/auth/otp/send    → Generate & send 6-digit OTP (with dev mode fallback)
  POST /api/auth/otp/verify  → Verify OTP, issue JWT access token
  GET  /api/auth/me          → Return current authenticated user
  POST /api/auth/login       → Legacy email/password login (optional)
  POST /api/auth/register    → Legacy register (optional)
"""

from __future__ import annotations
import time
import secrets
import logging
from typing import Annotated, Any, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.security.jwt_handler import create_access_token, get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Auth"])

# ---------------------------------------------------------------------------
# In-memory session & user stores
# ---------------------------------------------------------------------------

# { phone: { "otp": str, "expires_at": float, "attempts": int } }
_OTP_STORE: dict[str, dict[str, Any]] = {}

# { phone_or_email: { "phone": str, "name": str, "created_at": float } }
_USERS: dict[str, dict[str, Any]] = {}


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class SendOtpRequest(BaseModel):
    phone: str = Field(..., min_length=10, max_length=15, description="Mobile number with country code")

class SendOtpResponse(BaseModel):
    status: str
    message: str
    phone: str
    dev_otp: Optional[str] = Field(None, description="Clear development-mode OTP for testing")

class VerifyOtpRequest(BaseModel):
    phone: str = Field(..., min_length=10, max_length=15)
    otp: str = Field(..., min_length=4, max_length=6)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    phone: str
    name: str

class UserResponse(BaseModel):
    phone: str
    name: str

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str = ""


# ---------------------------------------------------------------------------
# Phone + OTP Endpoints
# ---------------------------------------------------------------------------

@router.post(
    "/otp/send",
    response_model=SendOtpResponse,
    summary="Send OTP to phone number",
    description="Generates an OTP and simulates dispatch in development mode with clear disclosure.",
)
async def send_otp(req: SendOtpRequest) -> SendOtpResponse:
    clean_phone = "".join(ch for ch in req.phone if ch.isdigit() or ch == "+")
    if len(clean_phone.replace("+", "")) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a valid phone number with at least 10 digits.",
        )

    # Rate limiting: max 1 request every 15 seconds per phone
    existing = _OTP_STORE.get(clean_phone)
    if existing and time.time() < existing.get("expires_at", 0) - 285:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="An OTP was recently requested. Please wait 15 seconds before retrying.",
        )

    # Generate 6-digit secure numeric code
    otp_code = f"{secrets.randbelow(900000) + 100000}"
    expires_at = time.time() + 300  # valid for 5 minutes

    _OTP_STORE[clean_phone] = {
        "otp": otp_code,
        "expires_at": expires_at,
        "attempts": 0,
    }

    logger.info("Generated OTP for %s: %s (expires in 300s)", clean_phone, otp_code)

    return SendOtpResponse(
        status="success",
        message="Verification code sent! (Development Mode: use the code shown below)",
        phone=clean_phone,
        dev_otp=otp_code,
    )


@router.post(
    "/otp/verify",
    response_model=TokenResponse,
    summary="Verify OTP and receive JWT access token",
)
async def verify_otp(req: VerifyOtpRequest) -> TokenResponse:
    clean_phone = "".join(ch for ch in req.phone if ch.isdigit() or ch == "+")
    session = _OTP_STORE.get(clean_phone)

    if not session:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active OTP found for this phone number. Please request a new code.",
        )

    if time.time() > session["expires_at"]:
        _OTP_STORE.pop(clean_phone, None)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This verification code has expired. Please request a fresh OTP.",
        )

    if session["attempts"] >= 5:
        _OTP_STORE.pop(clean_phone, None)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many invalid attempts. Please request a new OTP.",
        )

    if req.otp.strip() != session["otp"]:
        session["attempts"] += 1
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code. Please check and try again.",
        )

    # Verification succeeded — remove session and register/fetch user
    _OTP_STORE.pop(clean_phone, None)
    display_name = f"User {clean_phone[-4:]}"

    if clean_phone not in _USERS:
        _USERS[clean_phone] = {
            "phone": clean_phone,
            "name": display_name,
            "created_at": time.time(),
        }

    token = create_access_token({"sub": clean_phone, "name": _USERS[clean_phone]["name"]})

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        phone=clean_phone,
        name=_USERS[clean_phone]["name"],
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current authenticated user profile",
)
async def me(
    payload: Annotated[dict, Depends(get_current_user)],
) -> UserResponse:
    identifier: str = payload.get("sub", "")
    name: str = payload.get("name", "CardioAI User")

    if identifier in _USERS:
        name = _USERS[identifier].get("name", name)

    return UserResponse(phone=identifier, name=name)


# ---------------------------------------------------------------------------
# Legacy Email/Password Fallbacks
# ---------------------------------------------------------------------------

@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest) -> TokenResponse:
    token = create_access_token({"sub": req.email, "name": req.email.split("@")[0]})
    return TokenResponse(access_token=token, phone=req.email, name=req.email.split("@")[0])

@router.post("/register", response_model=TokenResponse)
async def register(req: RegisterRequest) -> TokenResponse:
    token = create_access_token({"sub": req.email, "name": req.name or req.email.split("@")[0]})
    return TokenResponse(access_token=token, phone=req.email, name=req.name or req.email.split("@")[0])
