from __future__ import annotations

from datetime import datetime, timedelta, timezone
from functools import lru_cache
from typing import Any

from passlib.context import CryptContext
from jose import JWTError, jwt

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@lru_cache
def get_token_settings() -> tuple[str, str, int]:
    return settings.jwt_secret_key, settings.jwt_algorithm, settings.jwt_expiration_minutes


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(subject: str, claims: dict[str, Any] | None = None) -> str:
    secret_key, algorithm, expiration_minutes = get_token_settings()
    payload = dict(claims or {})
    expire = datetime.now(timezone.utc) + timedelta(minutes=expiration_minutes)
    payload.update({"sub": subject, "exp": expire})
    return jwt.encode(payload, secret_key, algorithm=algorithm)


def decode_access_token(token: str) -> dict[str, Any]:
    secret_key, algorithm, _ = get_token_settings()
    return jwt.decode(token, secret_key, algorithms=[algorithm])


def safe_decode_access_token(token: str) -> dict[str, Any] | None:
    try:
        return decode_access_token(token)
    except JWTError:
        return None
