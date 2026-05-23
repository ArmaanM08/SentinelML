from __future__ import annotations

from dataclasses import dataclass

from sklearn.ensemble import IsolationForest


@dataclass(slots=True)
class AnomalyModelConfig:
    contamination: float = 0.08
    random_state: int = 42


def build_anomaly_model(config: AnomalyModelConfig | None = None) -> IsolationForest:
    model_config = config or AnomalyModelConfig()
    return IsolationForest(
        contamination=model_config.contamination,
        random_state=model_config.random_state,
        n_estimators=200,
    )
