from __future__ import annotations

from dataclasses import dataclass

import pandas as pd


@dataclass(slots=True)
class PredictiveAnalyticsSummary:
    feature_summary: dict[str, float]
    target_distribution: dict[str, int]


def build_summary(frame: pd.DataFrame) -> PredictiveAnalyticsSummary:
    numeric = frame.select_dtypes(include='number')
    feature_summary = {
        'rows': float(len(frame)),
        'columns': float(len(frame.columns)),
        'mean_feature_a': float(numeric['feature_a'].mean()) if 'feature_a' in numeric else 0.0,
        'mean_feature_b': float(numeric['feature_b'].mean()) if 'feature_b' in numeric else 0.0,
        'mean_feature_c': float(numeric['feature_c'].mean()) if 'feature_c' in numeric else 0.0,
    }
    if 'target' in frame.columns:
        target_distribution = frame['target'].value_counts().to_dict()
    else:
        target_distribution = {}
    return PredictiveAnalyticsSummary(feature_summary=feature_summary, target_distribution=target_distribution)
