"""
FastAPI router — ML prediction endpoints.

Routes:
  POST /api/predict       → PredictResponse
  GET  /api/model-info    → ModelInfoResponse
"""

from __future__ import annotations

import logging

from fastapi import APIRouter, HTTPException

from app.schemas.predict import ModelInfoResponse, PredictRequest, PredictResponse
from app.services import ml_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Prediction"])


@router.post(
    "/predict",
    response_model=PredictResponse,
    summary="Heart-disease risk prediction",
    description=(
        "Accepts 13 clinical feature values and returns a heart-disease risk "
        "estimate. **Educational use only — not a medical diagnostic tool.**"
    ),
)
async def predict_heart_disease(request: PredictRequest) -> PredictResponse:
    """
    Run the CardioAI pipeline on the submitted clinical features.

    - **422**: validation error (out-of-range or missing fields)
    - **503**: model artifact not loaded (run train.py first)
    - **500**: unexpected server error
    """
    try:
        result = ml_service.predict(request.model_dump())
        return PredictResponse(**result)
    except FileNotFoundError as exc:
        logger.error("Model artifact missing: %s", exc)
        raise HTTPException(
            status_code=503,
            detail=(
                "Model is not available. Please run the training script "
                "(ml/training/train.py) to generate the model artifact."
            ),
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected error during prediction")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc


@router.get(
    "/model-info",
    response_model=ModelInfoResponse,
    summary="Model metadata",
    description="Returns metadata about the currently loaded CardioAI model.",
)
async def model_info() -> ModelInfoResponse:
    """
    Retrieve model name, version, dataset info, evaluation metrics, and feature list.

    - **503**: model artifact not loaded (run train.py first)
    - **500**: unexpected server error
    """
    try:
        info = ml_service.get_model_info()
        return ModelInfoResponse(**info)
    except FileNotFoundError as exc:
        logger.error("Model artifact missing: %s", exc)
        raise HTTPException(
            status_code=503,
            detail=(
                "Model is not available. Please run the training script "
                "(ml/training/train.py) to generate the model artifact."
            ),
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected error retrieving model info")
        raise HTTPException(status_code=500, detail=f"Could not retrieve model info: {exc}") from exc
