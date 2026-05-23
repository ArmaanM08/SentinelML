from __future__ import annotations

from typing import Any

from app.schemas.ai import (
    AIInsightListResponse,
    AIInsightResponse,
    AIQueryRequest,
    AIQueryResponse,
    AIRecommendationResponse,
    AISentimentResponse,
    AISummaryResponse,
    AITagResponse,
    AITextRequest,
    AIDocumentIntelligenceResponse,
)
from app.services.ai_response_repository import AIResponseRepository
from app.services.gemini_service import GeminiService
from app.services.nlp_pipeline import NLPPipeline


class AIService:
    def __init__(self, repository: AIResponseRepository) -> None:
        self.gemini_service = GeminiService(repository)
        self.nlp_pipeline = NLPPipeline(self.gemini_service)

    def summarize(self, payload: AITextRequest) -> AISummaryResponse:
        data, cached, cache_key = self.gemini_service.summarize(payload.text, payload.context)
        return AISummaryResponse(
            cached=cached,
            model_name='gemini-1.5-flash',
            cache_key=cache_key,
            summary=str(data.get('summary', '')),
            key_points=[str(item) for item in data.get('key_points', [])],
            one_next_action=str(data.get('one_next_action', '')),
        )

    def tag(self, payload: AITextRequest) -> AITagResponse:
        data, cached, cache_key = self.gemini_service.tag(payload.text, payload.context)
        return AITagResponse(
            cached=cached,
            model_name='gemini-1.5-flash',
            cache_key=cache_key,
            tags=[str(item) for item in data.get('tags', [])],
            rationale=[str(item) for item in data.get('rationale', [])],
        )

    def recommend(self, payload: AITextRequest) -> AIRecommendationResponse:
        data, cached, cache_key = self.gemini_service.recommend(payload.text, payload.context)
        return AIRecommendationResponse(
            cached=cached,
            model_name='gemini-1.5-flash',
            cache_key=cache_key,
            recommendations=[str(item) for item in data.get('recommendations', [])],
            priorities=[str(item) for item in data.get('priorities', [])],
        )

    def insights(self, payload: AITextRequest) -> AIInsightListResponse:
        data, cached, cache_key = self.gemini_service.operational_insights(payload.text, payload.context)
        return AIInsightListResponse(
            cached=cached,
            model_name='gemini-1.5-flash',
            cache_key=cache_key,
            insights=[str(item) for item in data.get('insights', [])],
        )

    def sentiment(self, payload: AITextRequest) -> AISentimentResponse:
        data, cached, cache_key = self.gemini_service.sentiment(payload.text, payload.context)
        return AISentimentResponse(
            cached=cached,
            model_name='gemini-1.5-flash',
            cache_key=cache_key,
            label=str(data.get('label', 'neutral')),
            score=float(data.get('score', 0.0)),
            explanation=str(data.get('explanation', '')),
        )

    def query(self, payload: AIQueryRequest) -> AIQueryResponse:
        data, cached, cache_key = self.gemini_service.query(payload.question, payload.context, payload.documents)
        return AIQueryResponse(
            cached=cached,
            model_name='gemini-1.5-flash',
            cache_key=cache_key,
            answer=str(data.get('answer', '')),
            follow_up_questions=[str(item) for item in data.get('follow_up_questions', [])],
            evidence=[str(item) for item in data.get('evidence', [])],
        )

    def document_intelligence(self, payload: AITextRequest) -> AIDocumentIntelligenceResponse:
        result = self.nlp_pipeline.analyze_document(payload.text, payload.context)
        combined_cache_key = self.gemini_service.repository.create_cache_key('document_intelligence', payload.model_dump())
        return AIDocumentIntelligenceResponse(
            cached=False,
            model_name='gemini-1.5-flash',
            cache_key=combined_cache_key,
            summary=str(result.summary.get('summary', '')),
            tags=[str(item) for item in result.tags.get('tags', [])],
            sentiment_label=str(result.sentiment.get('label', 'neutral')),
            sentiment_score=float(result.sentiment.get('score', 0.0)),
            recommendations=[str(item) for item in result.recommendations.get('recommendations', [])],
            insights=[str(item) for item in result.insights.get('insights', [])],
        )

    def response_bundle(self, payload: AITextRequest) -> AIInsightResponse:
        summary = self.summarize(payload)
        tags = self.tag(payload)
        recommendations = self.recommend(payload)
        insights = self.insights(payload)
        sentiment = self.sentiment(payload)
        return AIInsightResponse(
            cached=summary.cached or tags.cached or recommendations.cached or insights.cached or sentiment.cached,
            model_name=summary.model_name,
            cache_key=summary.cache_key,
            summary=summary.summary,
            key_points=summary.key_points,
            tags=tags.tags,
            recommendations=recommendations.recommendations,
            operational_insights=insights.insights,
            sentiment_label=sentiment.label,
            sentiment_score=sentiment.score,
            sentiment_explanation=sentiment.explanation,
        )
