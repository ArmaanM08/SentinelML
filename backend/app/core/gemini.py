from __future__ import annotations

from functools import lru_cache

from google import generativeai as genai

from app.core.config import settings


@lru_cache
def get_gemini_model():
    raw_key = settings.gemini_api_key or ""
    # Normalize common confusable characters and stray whitespace.
    normalized_key = raw_key.strip().replace("\u0410", "A")

    if not normalized_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")
    genai.configure(api_key=normalized_key)
    return genai.GenerativeModel(settings.gemini_model)
