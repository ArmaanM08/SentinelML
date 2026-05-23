from __future__ import annotations

import json
from typing import Any

SUMMARY_SYSTEM = "You are SentinelML's AI assistant. Produce concise, useful, production-ready outputs."


def _wrap_json_payload(title: str, payload: dict[str, Any]) -> str:
    return f"{title}\n\nINPUT JSON:\n{json.dumps(payload, indent=2, sort_keys=True)}\n\nReturn JSON only."


def build_summary_prompt(text: str, context: str | None = None) -> str:
    payload = {"text": text, "context": context}
    return _wrap_json_payload(
        "Summarize the provided document for business users. Include summary, key_points, and one_next_action.",
        payload,
    )


def build_tag_prompt(text: str, context: str | None = None) -> str:
    payload = {"text": text, "context": context}
    return _wrap_json_payload(
        "Generate 5-8 concise auto-tags and a one-line rationale for each tag.",
        payload,
    )


def build_recommendation_prompt(text: str, context: str | None = None) -> str:
    payload = {"text": text, "context": context}
    return _wrap_json_payload(
        "Recommend operational actions based on the text. Return prioritized recommendations.",
        payload,
    )


def build_insight_prompt(text: str, context: str | None = None) -> str:
    payload = {"text": text, "context": context}
    return _wrap_json_payload(
        "Generate operational insights, risks, and opportunities. Make them actionable.",
        payload,
    )


def build_query_prompt(question: str, context: str | None = None, documents: list[str] | None = None) -> str:
    payload = {"question": question, "context": context, "documents": documents or []}
    return _wrap_json_payload(
        "Answer the user's question using the provided context and documents. If evidence is missing, say what is missing.",
        payload,
    )


def build_sentiment_prompt(text: str, context: str | None = None) -> str:
    payload = {"text": text, "context": context}
    return _wrap_json_payload(
        "Perform sentiment analysis. Return label, score, and explanation.",
        payload,
    )
