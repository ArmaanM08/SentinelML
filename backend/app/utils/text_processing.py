from __future__ import annotations

import re

WHITESPACE_PATTERN = re.compile(r"\s+")
NON_PRINTABLE_PATTERN = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


def clean_text(text: str) -> str:
    normalized = NON_PRINTABLE_PATTERN.sub(" ", text)
    normalized = normalized.replace("\r", " ").replace("\n", " ")
    normalized = WHITESPACE_PATTERN.sub(" ", normalized)
    return normalized.strip().lower()


def is_non_empty(value: object) -> bool:
    return value is not None and str(value).strip() != ""
