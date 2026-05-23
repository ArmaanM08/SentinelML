from __future__ import annotations

from typing import Any

from fastapi import HTTPException, status

from app.core.config import settings
from app.core.gemini import get_gemini_model
from app.core.gemini_exceptions import GeminiConfigurationError, GeminiResponseParseError, GeminiServiceError
from app.prompts.gemini_templates import (
    build_insight_prompt,
    build_query_prompt,
    build_recommendation_prompt,
    build_sentiment_prompt,
    build_summary_prompt,
    build_tag_prompt,
)
from app.services.ai_response_repository import AIResponseRepository
from app.utils.json_utils import parse_json_text


class GeminiService:
    def __init__(self, repository: AIResponseRepository) -> None:
        self.repository = repository
        self.model = None

    def _get_model(self):
        api_key = settings.gemini_api_key or ""
        if not api_key:
            raise GeminiConfigurationError("GEMINI_API_KEY is missing")
        # Fail fast on malformed keys to avoid long gRPC hangs/timeouts.
        # Valid Google AI keys are ASCII and typically start with "AIza".
        if not api_key.isascii() or not api_key.startswith("AIza"):
            raise GeminiConfigurationError("GEMINI_API_KEY is malformed")
        if self.model is None:
            self.model = get_gemini_model()
        return self.model

    def _generate_json(self, request_type: str, payload: dict[str, Any], prompt_text: str) -> tuple[dict[str, Any], bool, str]:
        cache_key = self.repository.create_cache_key(request_type, payload)
        cached = self.repository.get_cached_response(cache_key)
        if cached:
            return cached.response_payload, True, cache_key

        model = self._get_model()
        last_error: Exception | None = None
        for _ in range(2):
            try:
                response = model.generate_content(
                    prompt_text,
                    generation_config={
                        'temperature': settings.gemini_temperature,
                        'response_mime_type': 'application/json',
                    },
                )
                raw_text = getattr(response, 'text', '') or ''
                parsed = parse_json_text(raw_text)
                self.repository.save_cached_response(
                    request_type=request_type,
                    cache_key=cache_key,
                    prompt_text=prompt_text,
                    input_payload=payload,
                    response_payload=parsed,
                    model_name=settings.gemini_model,
                )
                return parsed, False, cache_key
            except Exception as exc:  # pragma: no cover - external API failure path
                last_error = exc

        raise GeminiServiceError(f"Gemini request failed: {last_error}")

    def summarize(self, text: str, context: str | None = None) -> tuple[dict[str, Any], bool, str]:
        prompt = build_summary_prompt(text, context)
        return self._generate_json('summary', {'text': text, 'context': context}, prompt)

    def tag(self, text: str, context: str | None = None) -> tuple[dict[str, Any], bool, str]:
        prompt = build_tag_prompt(text, context)
        return self._generate_json('tagging', {'text': text, 'context': context}, prompt)

    def recommend(self, text: str, context: str | None = None) -> tuple[dict[str, Any], bool, str]:
        prompt = build_recommendation_prompt(text, context)
        return self._generate_json('recommendation', {'text': text, 'context': context}, prompt)

    def operational_insights(self, text: str, context: str | None = None) -> tuple[dict[str, Any], bool, str]:
        prompt = build_insight_prompt(text, context)
        return self._generate_json('insight', {'text': text, 'context': context}, prompt)

    def query(self, question: str, context: str | None = None, documents: list[str] | None = None) -> tuple[dict[str, Any], bool, str]:
        prompt = build_query_prompt(question, context, documents)
        return self._generate_json('query', {'question': question, 'context': context, 'documents': documents or []}, prompt)

    def sentiment(self, text: str, context: str | None = None) -> tuple[dict[str, Any], bool, str]:
        prompt = build_sentiment_prompt(text, context)
        return self._generate_json('sentiment', {'text': text, 'context': context}, prompt)
