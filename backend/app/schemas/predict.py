"""
Pydantic v2 schemas for the prediction endpoints.
"""

from __future__ import annotations

from typing import Optional, Dict, Any

from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    age: int = Field(..., ge=1, le=120, description="Age in years")
    sex: int = Field(..., ge=0, le=1, description="Sex: 0=Female, 1=Male")
    cp: int = Field(
        ...,
        ge=1,
        le=4,
        description=(
            "Chest pain type: 1=typical angina, 2=atypical angina, "
            "3=non-anginal pain, 4=asymptomatic"
        ),
    )
    trestbps: int = Field(..., ge=80, le=250, description="Resting blood pressure (mm Hg)")
    chol: int = Field(..., ge=100, le=600, description="Serum cholesterol (mg/dl)")
    fbs: int = Field(
        ..., ge=0, le=1, description="Fasting blood sugar >120 mg/dl: 0=No, 1=Yes"
    )
    restecg: int = Field(
        ...,
        ge=0,
        le=2,
        description=(
            "Resting ECG: 0=Normal, 1=ST-T wave abnormality, "
            "2=Left ventricular hypertrophy"
        ),
    )
    thalach: int = Field(..., ge=60, le=250, description="Maximum heart rate achieved")
    exang: int = Field(
        ..., ge=0, le=1, description="Exercise-induced angina: 0=No, 1=Yes"
    )
    oldpeak: float = Field(
        ...,
        ge=0.0,
        le=10.0,
        description="ST depression induced by exercise relative to rest",
    )
    slope: int = Field(
        ...,
        ge=1,
        le=3,
        description=(
            "Slope of peak exercise ST segment: "
            "1=upsloping, 2=flat, 3=downsloping"
        ),
    )
    ca: int = Field(
        ...,
        ge=0,
        le=3,
        description="Number of major vessels colored by fluoroscopy (0-3)",
    )
    thal: int = Field(
        ...,
        ge=3,
        le=7,
        description="Thalassemia: 3=normal, 6=fixed defect, 7=reversible defect",
    )

    # Contextual flags
    assessment_type: Optional[str] = Field("manual_health", description="manual_health or document_upload")
    ecg_evidence_available: Optional[bool] = Field(False, description="Whether authentic ECG evidence was uploaded")
    ecg_analysis_status: Optional[str] = Field("not_requested", description="completed | unavailable | not_requested | failed")
    optional_health_info: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional user-provided health info")

    model_config = {
        "json_schema_extra": {
            "example": {
                "age": 54,
                "sex": 1,
                "cp": 4,
                "trestbps": 140,
                "chol": 239,
                "fbs": 0,
                "restecg": 0,
                "thalach": 160,
                "exang": 0,
                "oldpeak": 1.2,
                "slope": 1,
                "ca": 0,
                "thal": 3,
            }
        }
    }


class PredictResponse(BaseModel):
    prediction: int
    risk_category: str
    risk_label: str
    probability_positive: Optional[float]
    probability_negative: Optional[float]
    feature_importance: dict
    input_summary: dict
    model_version: str
    disclaimer: str

    assessment_type: str = "manual_health"
    ecg_evidence_available: bool = False
    ecg_analysis_status: str = "not_requested"
    optional_health_info: Optional[Dict[str, Any]] = None


class ModelInfoResponse(BaseModel):
    model_name: str
    model_version: str
    dataset: str
    dataset_source: str
    n_features: int
    feature_names: list[str]
    evaluation: dict
    training_date: str
    disclaimer: str
