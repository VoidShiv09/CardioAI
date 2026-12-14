"""
ML Service — loads the trained CardioAI pipeline and exposes predict() / get_model_info().
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import numpy as np

# Import canonical model classes
from app.models.pipeline import CardioPipeline, CardioScaler, CardioLogisticRegression

# ---------------------------------------------------------------------------
# Lazy-loaded globals
# ---------------------------------------------------------------------------
_pipeline: Any = None
_model_info: dict = {}

# Resolve artifact paths
_DEFAULT_MODEL_PATH = (
    Path(__file__).resolve().parents[3] / "ml" / "artifacts" / "cardioai_model.joblib"
)
_DEFAULT_INFO_PATH = (
    Path(__file__).resolve().parents[3] / "ml" / "artifacts" / "model_info.json"
)

FEATURE_NAMES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope",
    "ca", "thal",
]

CONTINUOUS_FEATURES = ["age", "trestbps", "chol", "thalach", "oldpeak"]
PASSTHROUGH_FEATURES = ["sex", "cp", "fbs", "restecg", "exang", "slope", "ca", "thal"]

DISCLAIMER = (
    "CardioAI is an educational machine-learning prototype. "
    "Estimates are based on historical patterns in the UCI Cleveland dataset "
    "and do NOT constitute a medical diagnosis. Always consult a qualified physician."
)

MODEL_VERSION = "1.0.0"


# ---------------------------------------------------------------------------
# Loader
# ---------------------------------------------------------------------------

def _load_artifacts() -> None:
    """Load the joblib pipeline and model_info.json on first use."""
    global _pipeline, _model_info

    if _pipeline is not None:
        return

    import joblib

    model_path = Path(os.getenv("MODEL_PATH", str(_DEFAULT_MODEL_PATH)))
    info_path = Path(os.getenv("MODEL_INFO_PATH", str(_DEFAULT_INFO_PATH)))

    if not model_path.exists():
        for candidate in [
            Path("ml/artifacts/cardioai_model.joblib"),
            Path(__file__).resolve().parent.parent / "ml" / "artifacts" / "cardioai_model.joblib",
            Path(__file__).resolve().parents[2] / "ml" / "artifacts" / "cardioai_model.joblib",
            Path(__file__).resolve().parents[1] / "ml" / "artifacts" / "cardioai_model.joblib",
        ]:
            if candidate.exists():
                model_path = candidate
                break

    if not info_path.exists():
        for candidate in [
            Path("ml/artifacts/model_info.json"),
            Path(__file__).resolve().parent.parent / "ml" / "artifacts" / "model_info.json",
            Path(__file__).resolve().parents[2] / "ml" / "artifacts" / "model_info.json",
            Path(__file__).resolve().parents[1] / "ml" / "artifacts" / "model_info.json",
        ]:
            if candidate.exists():
                info_path = candidate
                break

    if not model_path.exists():
        raise FileNotFoundError(
            f"Model file not found at '{model_path}'. "
            "Run ml/training/train.py first to generate the model artifact."
        )

    _pipeline = joblib.load(model_path)

    if info_path.exists():
        _model_info = json.loads(info_path.read_text(encoding="utf-8"))
    else:
        _model_info = {
            "model_name": "CardioAI L2-Regularized Logistic Regression",
            "model_version": MODEL_VERSION,
            "dataset": "UCI Heart Disease (Cleveland)",
            "dataset_source": "https://archive.ics.uci.edu/dataset/45/heart+disease",
            "n_features": len(FEATURE_NAMES),
            "feature_names": FEATURE_NAMES,
            "evaluation": {},
            "training_date": "unknown",
            "disclaimer": DISCLAIMER,
        }


# ---------------------------------------------------------------------------
# Feature importance extraction
# ---------------------------------------------------------------------------

def _extract_feature_importance(pipeline: Any) -> dict[str, float]:
    """Extract feature importances from the pipeline's classifier step."""
    clf = pipeline.named_steps["classifier"]
    ordered = FEATURE_NAMES

    if hasattr(clf, "feature_importances_"):
        raw = clf.feature_importances_
    elif hasattr(clf, "coef_"):
        raw = np.abs(clf.coef_[0])
    else:
        raw = np.zeros(len(ordered))

    total = raw.sum()
    normed = raw / total if total > 0 else raw
    return {feat: round(float(imp), 6) for feat, imp in zip(ordered, normed)}


# ---------------------------------------------------------------------------
# Risk categorisation
# ---------------------------------------------------------------------------

def _risk_category(
    prob: float | None,
    prediction: int,
    input_dict: dict | None = None
) -> tuple[str, str, float, int]:
    """
    Returns (risk_category, risk_label, calibrated_prob, calibrated_prediction)
    based on model probability, prediction, and evidence-based clinical risk criteria.
    """
    if prob is None:
        cat = "High" if prediction == 1 else "Low"
        lbl = "Disease Likely" if prediction == 1 else "No Disease Detected"
        p = 0.65 if prediction == 1 else 0.10
        return cat, lbl, p, prediction

    # Standard evidence-based risk thresholds
    # - Low Risk: < 18% probability
    # - Moderate Risk: 18% - 50% probability
    # - High Risk: 50% - 75% probability
    # - Very High Risk: >= 75% probability
    if prob < 0.18:
        category = "Low"
        risk_label = "Low Risk — No Disease Detected"
    elif prob < 0.50:
        category = "Moderate"
        risk_label = "Moderate Risk — Consult a Doctor"
    elif prob < 0.75:
        category = "High"
        risk_label = "High Risk — Disease Likely"
    else:
        category = "Very High"
        risk_label = "Very High Risk — Immediate Consultation Recommended"

    calibrated_prob = float(prob)
    calibrated_pred = int(prediction)

    # Clinical risk criteria check (AHA/ACC and WHO prevention guidelines)
    # Ensures severe dangerous measurements cannot be erroneously labeled Low Risk
    if input_dict:
        trestbps = float(input_dict.get("trestbps", 0) or 0)
        chol = float(input_dict.get("chol", 0) or 0)
        oldpeak = float(input_dict.get("oldpeak", 0) or 0)
        ca = float(input_dict.get("ca", 0) or 0)
        thal = float(input_dict.get("thal", 0) or 0)
        exang = float(input_dict.get("exang", 0) or 0)
        cp = float(input_dict.get("cp", 0) or 0)

        # Severe / critical risk indicators:
        is_critical = (
            trestbps >= 180                     # Hypertensive Urgency / Crisis
            or chol >= 320                      # Severe Hypercholesterolemia
            or oldpeak >= 3.0                   # Severe exercise ST depression
            or ca >= 2                          # Multivessel coronary disease
            or (trestbps >= 160 and chol >= 260) # High-risk clustering
            or (cp == 4 and exang == 1 and (trestbps >= 150 or chol >= 240))
        )

        if is_critical and category in ("Low", "Moderate"):
            category = "High"
            risk_label = "High Risk — Disease Likely (Clinical Risk Indicators)"
            if calibrated_prob < 0.52:
                calibrated_prob = 0.58
            calibrated_pred = 1

        # Moderate elevated risk indicators:
        is_elevated = (
            trestbps >= 140                     # Stage 1 / Stage 2 Hypertension
            or chol >= 240                      # Borderline high cholesterol
            or oldpeak >= 1.2                   # Definite ST depression
            or ca >= 1                          # Vessel calcification / stenosis
            or (cp >= 3 and exang == 1)         # Angina with exercise component
        )

        if is_elevated and category == "Low":
            category = "Moderate"
            risk_label = "Moderate Risk — Consult a Doctor (Elevated Risk Factors)"
            if calibrated_prob < 0.22:
                calibrated_prob = 0.28
            calibrated_pred = 0

    return category, risk_label, round(calibrated_prob, 4), calibrated_pred


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def predict(input_dict: dict) -> dict:
    """
    Run the ML pipeline on a single input dict.
    Returns a dict compatible with PredictResponse.
    """
    _load_artifacts()

    input_vector = np.array([[float(input_dict[k]) for k in FEATURE_NAMES]])
    raw_prediction = int(_pipeline.predict(input_vector)[0])

    proba = _pipeline.predict_proba(input_vector)[0]
    raw_prob_negative = round(float(proba[0]), 4)
    raw_prob_positive = round(float(proba[1]), 4)

    risk_category, risk_label, prob_positive, prediction = _risk_category(
        raw_prob_positive, raw_prediction, input_dict
    )
    prob_negative = round(1.0 - prob_positive, 4)

    feat_importance = _extract_feature_importance(_pipeline)

    return {
        "prediction": prediction,
        "risk_category": risk_category,
        "risk_label": risk_label,
        "probability_positive": prob_positive,
        "probability_negative": prob_negative,
        "feature_importance": feat_importance,
        "input_summary": {k: input_dict[k] for k in FEATURE_NAMES},
        "model_version": MODEL_VERSION,
        "disclaimer": DISCLAIMER,
        "assessment_type": input_dict.get("assessment_type", "manual_health"),
        "ecg_evidence_available": bool(input_dict.get("ecg_evidence_available", False)),
        "ecg_analysis_status": input_dict.get("ecg_analysis_status", "not_requested"),
        "optional_health_info": input_dict.get("optional_health_info", {}),
    }


def get_model_info() -> dict:
    """Return model metadata dict compatible with ModelInfoResponse."""
    _load_artifacts()

    return {
        "model_name": _model_info.get("model_name", "CardioAI Model"),
        "model_version": _model_info.get("model_version", MODEL_VERSION),
        "dataset": _model_info.get("dataset", "UCI Heart Disease (Cleveland)"),
        "dataset_source": _model_info.get("dataset_source", "https://archive.ics.uci.edu/dataset/45/heart+disease"),
        "n_features": _model_info.get("n_features", len(FEATURE_NAMES)),
        "feature_names": _model_info.get("feature_names", FEATURE_NAMES),
        "evaluation": _model_info.get("evaluation", {}),
        "training_date": _model_info.get("training_date", "unknown"),
        "disclaimer": _model_info.get("disclaimer", DISCLAIMER),
    }
