from __future__ import annotations

import pandas as pd

from ml_engine.data.preprocessing import FEATURE_COLUMNS


def engineer_features(frame: pd.DataFrame) -> pd.DataFrame:
    engineered = frame.copy()
    engineered['feature_sum'] = engineered[FEATURE_COLUMNS].sum(axis=1)
    engineered['feature_mean'] = engineered[FEATURE_COLUMNS].mean(axis=1)
    engineered['feature_range'] = engineered[FEATURE_COLUMNS].max(axis=1) - engineered[FEATURE_COLUMNS].min(axis=1)
    engineered['feature_balance'] = engineered['feature_a'] - engineered['feature_b']
    return engineered
