from __future__ import annotations

from dataclasses import dataclass

from app.services.gemini_service import GeminiService


@dataclass(slots=True)
class DocumentIntelligenceResult:
    summary: dict
    tags: dict
    recommendations: dict
    insights: dict
    sentiment: dict


class NLPPipeline:
    def __init__(self, gemini_service: GeminiService) -> None:
        self.gemini_service = gemini_service

    def analyze_document(self, text: str, context: str | None = None) -> DocumentIntelligenceResult:
        summary = self.gemini_service.summarize(text, context)[0]
        tags = self.gemini_service.tag(text, context)[0]
        recommendations = self.gemini_service.recommend(text, context)[0]
        insights = self.gemini_service.operational_insights(text, context)[0]
        sentiment = self.gemini_service.sentiment(text, context)[0]
        return DocumentIntelligenceResult(
            summary=summary,
            tags=tags,
            recommendations=recommendations,
            insights=insights,
            sentiment=sentiment,
        )
