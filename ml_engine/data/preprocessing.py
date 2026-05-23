from __future__ import annotations

import pandas as pd


FEATURE_COLUMNS = ["feature_a", "feature_b", "feature_c"]


def build_feature_frame(payload: dict[str, float]) -> pd.DataFrame:
    frame = pd.DataFrame([payload])
    for column in FEATURE_COLUMNS:
        if column not in frame.columns:
            frame[column] = 0.0
    return frame[FEATURE_COLUMNS].fillna(0.0)


def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Normalize and clean incoming dataframe to expected schema.

    Ensures feature columns exist, fills missing values, and preserves target column.
    """
    df = df.copy()
    for col in FEATURE_COLUMNS:
        if col not in df.columns:
            df[col] = 0.0
    # Ensure target exists (fill with 0 if missing)
    if 'target' not in df.columns:
        df['target'] = 0
    # Coerce numeric columns
    df[FEATURE_COLUMNS] = df[FEATURE_COLUMNS].apply(pd.to_numeric, errors='coerce').fillna(0.0)
    df['target'] = pd.to_numeric(df['target'], errors='coerce').fillna(0).astype(int)
    return df


def load_dataset(path: str | "pathlib.Path") -> pd.DataFrame:
    """Load dataset from a path. Supports CSV by default."""
    path = str(path)
    if path.endswith('.csv'):
        return pd.read_csv(path)
    # fallback to pandas read_table
    return pd.read_table(path)


def split_features_target(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    """Split dataframe into (features, target)."""
    features = df[FEATURE_COLUMNS]
    target = df['target']
    return features, target
