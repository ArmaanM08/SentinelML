from __future__ import annotations

from datetime import datetime, timedelta, timezone
from hashlib import sha256

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.ai_response import AIResponseCache
from app.utils.json_utils import stable_json_dumps


class AIResponseRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_cache_key(self, request_type: str, payload: dict) -> str:
        raw = f"{request_type}:{stable_json_dumps(payload)}"
        return sha256(raw.encode('utf-8')).hexdigest()

    def get_cached_response(self, cache_key: str) -> AIResponseCache | None:
        cache_entry = self.db.query(AIResponseCache).filter(AIResponseCache.cache_key == cache_key).first()
        if not cache_entry:
            return None
        if cache_entry.expires_at and cache_entry.expires_at < datetime.now(timezone.utc):
            return None
        cache_entry.hit_count += 1
        self.db.add(cache_entry)
        self.db.commit()
        self.db.refresh(cache_entry)
        return cache_entry

    def save_cached_response(
        self,
        request_type: str,
        cache_key: str,
        prompt_text: str,
        input_payload: dict,
        response_payload: dict,
        model_name: str,
    ) -> AIResponseCache:
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.gemini_cache_ttl_minutes)
        cache_entry = AIResponseCache(
            request_type=request_type,
            cache_key=cache_key,
            prompt_text=prompt_text,
            input_payload=input_payload,
            response_payload=response_payload,
            model_name=model_name,
            expires_at=expires_at,
        )
        self.db.add(cache_entry)
        self.db.commit()
        self.db.refresh(cache_entry)
        return cache_entry
