# ==============================================================================
# CardioAI — Production Multi-Stage Dockerfile
# ==============================================================================
# Builds React frontend and bundles it directly with the FastAPI backend
# Single-container deployment: Runs 24/7 on Render, Railway, Fly.io, or Hugging Face.

# ── Stage 1: Build React Frontend ──
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci || npm install

COPY frontend/ ./
RUN npm run build

# ── Stage 2: Python Backend & Static Host ──
FROM python:3.12-slim AS runner

WORKDIR /app

# Install system dependencies (including Tesseract OCR for Linux)
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    tesseract-ocr-eng \
    libmupdf-dev \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy ML artifacts and models
COPY ml/ ./ml/

# Copy Backend application
COPY backend/ ./backend/

# Copy built React frontend into FastAPI static folder
COPY --from=frontend-builder /app/frontend/dist ./backend/static

WORKDIR /app/backend

# Default port expected by cloud providers (Render, Railway, Fly.io)
ENV PORT=8000
ENV HOST=0.0.0.0
ENV MODEL_PATH=/app/ml/artifacts/cardioai_model.joblib
ENV MODEL_INFO_PATH=/app/ml/artifacts/model_info.json

EXPOSE 8000

# Start Uvicorn bound to $PORT
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

