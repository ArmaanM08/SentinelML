from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class AITextRequest(BaseModel):
    text: str = Field(min_length=1)
    context: str | None = None
    document_title: str | None = None


class AIQueryRequest(BaseModel):
    question: str = Field(min_length=1)
    context: str | None = None
    documents: list[str] = Field(default_factory=list)


class AIInsightResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    summary: str
    key_points: list[str]
    tags: list[str]
    recommendations: list[str]
    operational_insights: list[str]
    sentiment_label: str
    sentiment_score: float
    sentiment_explanation: str


class AISummaryResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    summary: str
    key_points: list[str]
    one_next_action: str


class AITagResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    tags: list[str]
    rationale: list[str]


class AIRecommendationResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    recommendations: list[str]
    priorities: list[str]


class AIInsightListResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    insights: list[str]


class AISentimentResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    label: str
    score: float
    explanation: str


class AIQueryResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    answer: str
    follow_up_questions: list[str]
    evidence: list[str]


class AIDocumentIntelligenceResponse(BaseModel):
    cached: bool
    model_name: str
    cache_key: str
    summary: str
    tags: list[str]
    sentiment_label: str
    sentiment_score: float
    recommendations: list[str]
    insights: list[str]


class AICacheMeta(BaseModel):
    cache_key: str
    cached: bool
    model_name: str
    request_type: str


class AIRetryResponse(BaseModel):
    attempts: int
    cached: bool
    payload: dict[str, Any]
