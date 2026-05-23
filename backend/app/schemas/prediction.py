from typing import Any

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    features: dict[str, float] = Field(default_factory=dict)
    model_version: str | None = None


class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    anomaly_label: str
    anomaly_score: float
    model_version: str
    metadata: dict[str, Any]


class RetrainRequest(BaseModel):
    dataset_path: str | None = None


class RetrainResponse(BaseModel):
    classifier_path: str
    anomaly_path: str
    rows_trained: int
    accuracy: float
    roc_auc: float
    confusion_matrix: list[list[int]]
    classification_report: dict[str, Any]
    summary: dict[str, Any]


class PredictionMetricsResponse(BaseModel):
    total_predictions: int
    positive_rate: float
    average_confidence: float
    anomaly_rate: float
