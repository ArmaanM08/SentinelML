from __future__ import annotations

from dataclasses import dataclass

from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline


@dataclass(slots=True)
class ClassificationModelConfig:
    n_estimators: int = 200
    random_state: int = 42


def build_classification_model(config: ClassificationModelConfig | None = None) -> RandomForestClassifier:
    model_config = config or ClassificationModelConfig()
    return RandomForestClassifier(
        n_estimators=model_config.n_estimators,
        random_state=model_config.random_state,
        class_weight='balanced',
    )
