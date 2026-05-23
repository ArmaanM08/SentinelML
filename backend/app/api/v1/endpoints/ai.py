from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.gemini_exceptions import GeminiServiceError
from app.dependencies import get_current_user, get_db
from app.schemas.ai import AIInsightResponse, AIQueryRequest, AIQueryResponse, AITextRequest, AIDocumentIntelligenceResponse, AISentimentResponse, AISummaryResponse, AITagResponse, AIRecommendationResponse
from app.services.ai_response_repository import AIResponseRepository
from app.services.ai_service import AIService

router = APIRouter(prefix="/ai", tags=["ai"])


def _service(db: Session) -> AIService:
    return AIService(AIResponseRepository(db))


@router.post("/summary", response_model=AISummaryResponse)
def summarize(payload: AITextRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> AISummaryResponse:
    return _service(db).summarize(payload)


@router.post("/tags", response_model=AITagResponse)
def auto_tag(payload: AITextRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> AITagResponse:
    return _service(db).tag(payload)


@router.post("/recommendations", response_model=AIRecommendationResponse)
def recommendations(payload: AITextRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> AIRecommendationResponse:
    return _service(db).recommend(payload)


@router.post("/insights", response_model=AIInsightResponse)
def insights(payload: AITextRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> AIInsightResponse:
    try:
        return _service(db).response_bundle(payload)
    except (TimeoutError, ConnectionError) as exc:
        # Graceful fallback if Gemini API times out
        return AIInsightResponse(
            cached=False,
            model_name="gemini-1.5-flash",
            cache_key="fallback-timeout",
            summary="AI service temporarily unavailable. Please try again.",
            key_points=["Gemini request timed out"],
            tags=["timeout"],
            recommendations=["Retry the request"],
            operational_insights=["Insights are temporarily unavailable."],
            sentiment_label="neutral",
            sentiment_score=0.0,
            sentiment_explanation="No sentiment analysis available while AI service is unavailable.",
        )
    except Exception as exc:
        # Any other error - return a user-friendly fallback
        return AIInsightResponse(
            cached=False,
            model_name="gemini-1.5-flash",
            cache_key="fallback-error",
            summary=f"AI service error: {str(exc)[:100]}",
            key_points=["Gemini response failed"],
            tags=["error"],
            recommendations=["Check system status"],
            operational_insights=["Automated insights are currently degraded."],
            sentiment_label="neutral",
            sentiment_score=0.0,
            sentiment_explanation="No sentiment analysis available due to AI service error.",
        )


@router.post("/query", response_model=AIQueryResponse)
def query(payload: AIQueryRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> AIQueryResponse:
    return _service(db).query(payload)


@router.post("/sentiment", response_model=AISentimentResponse)
def sentiment(payload: AITextRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> AISentimentResponse:
    return _service(db).sentiment(payload)


@router.post("/document-intelligence", response_model=AIDocumentIntelligenceResponse)
def document_intelligence(payload: AITextRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> AIDocumentIntelligenceResponse:
    return _service(db).document_intelligence(payload)
