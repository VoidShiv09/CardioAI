"""
CardioAI FastAPI Application Entry Point
========================================

Educational heart-disease risk estimation — NOT a medical diagnostic tool.
"""

from __future__ import annotations

import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent / ".env", override=False)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, predict, reports, statistics, assistant

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "uploads"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ──
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    yield
    # ── Shutdown — clean up any stray temp upload files ──
    for f in UPLOAD_DIR.glob("tmp_*"):
        try:
            f.unlink()
        except OSError:
            pass


app = FastAPI(
    title="CardioAI API",
    version="1.0.0",
    description="Educational heart-disease risk estimation — NOT a medical diagnostic tool.",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(predict.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(statistics.router, prefix="/api")
app.include_router(assistant.router, prefix="/api")


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/api/health", tags=["Health"])
async def health() -> dict:
    """Liveness probe — returns service status."""
    return {"status": "ok", "service": "CardioAI API", "version": "1.0.0"}


# ── Production Static Frontend (SPA Serving) ──────────────────────────────────
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Locate built frontend files (either in backend/static or frontend/dist)
STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
if not STATIC_DIR.exists():
    STATIC_DIR = Path(__file__).resolve().parents[2] / "frontend" / "dist"

if STATIC_DIR.exists():
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Do not intercept unmatched API or documentation endpoints
        if full_path == "api" or full_path.startswith("api/") or full_path in ["docs", "redoc", "openapi.json"]:
            raise HTTPException(status_code=404, detail="API route not found")
        target_file = STATIC_DIR / full_path
        if target_file.is_file():
            return FileResponse(target_file)
        return FileResponse(STATIC_DIR / "index.html")

