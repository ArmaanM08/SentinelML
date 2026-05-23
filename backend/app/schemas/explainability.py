from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class ExplainRequest(BaseModel):
    prediction_id: int | None = None
    features: dict[str, float] = Field(default_factory=dict)
    context: str | None = None


class ExplainResponse(BaseModel):
    prediction_id: int | None
    method: str
    prediction: str
    confidence: float
    explanation: str
    feature_importance: dict[str, float]
    feature_breakdown: list[dict[str, Any]]
    confidence_label: str
    confidence_score: float
    top_positive_features: list[str]
    top_negative_features: list[str]
    cached: bool = False
    explanation_log_id: int | None = None
    narrative: str


class ExplainLogListItem(BaseModel):
    id: int
    prediction_id: int | None
    method: str
    explanation_text: str
    confidence_score: float
    feature_importance: dict[str, Any]
    created_at: str
