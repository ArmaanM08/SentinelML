from __future__ import annotations

from typing import Any

FEATURE_LABELS = {
    'feature_a': 'Feature A',
    'feature_b': 'Feature B',
    'feature_c': 'Feature C',
}


def confidence_label(score: float) -> str:
    if score >= 0.85:
        return 'very high'
    if score >= 0.7:
        return 'high'
    if score >= 0.5:
        return 'moderate'
    return 'low'


def humanize_feature_name(name: str) -> str:
    return FEATURE_LABELS.get(name, name.replace('_', ' ').title())


def build_breakdown(feature_importance: dict[str, float]) -> list[dict[str, Any]]:
    ordered = sorted(feature_importance.items(), key=lambda item: abs(item[1]), reverse=True)
    breakdown: list[dict[str, Any]] = []
    for feature, score in ordered:
        direction = 'increased' if score >= 0 else 'decreased'
        breakdown.append(
            {
                'feature': feature,
                'label': humanize_feature_name(feature),
                'importance': float(score),
                'direction': direction,
                'impact': f"{humanize_feature_name(feature)} {direction} the prediction by {abs(score):.3f}",
            }
        )
    return breakdown


def top_features(feature_importance: dict[str, float], limit: int = 3) -> tuple[list[str], list[str]]:
    ordered = sorted(feature_importance.items(), key=lambda item: item[1], reverse=True)
    top_positive = [humanize_feature_name(name) for name, value in ordered if value > 0][:limit]
    top_negative = [humanize_feature_name(name) for name, value in sorted(feature_importance.items(), key=lambda item: item[1]) if value < 0][:limit]
    return top_positive, top_negative


def render_narrative(prediction: str, confidence: float, feature_importance: dict[str, float]) -> str:
    ordered = sorted(feature_importance.items(), key=lambda item: abs(item[1]), reverse=True)
    if not ordered:
        return f"The model predicted {prediction} with {confidence:.1%} confidence based on the available features."

    top_feature, top_score = ordered[0]
    direction = 'supporting' if top_score >= 0 else 'reducing'
    return (
        f"The model predicted {prediction} with {confidence:.1%} confidence. "
        f"{humanize_feature_name(top_feature)} was the strongest factor {direction} the outcome."
    )
