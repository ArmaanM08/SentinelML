from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline

from ml_engine.config import MLConfig
from ml_engine.data.preprocessing import build_feature_frame
from ml_engine.features.engineering import engineer_features
from ml_engine.models.persistence import ModelPersistence
from ml_engine.utils.logging import get_ml_logger


@dataclass(slots=True)
class PredictionOutput:
    prediction: str
    anomaly_label: str
    confidence: float
    anomaly_score: float
    model_version: str
    analytics: dict[str, Any]


class PredictionPipeline:
    def __init__(self, config: MLConfig | None = None) -> None:
        self.config = config or MLConfig()
        self.persistence = ModelPersistence(self.config.artifact_dir)
        self.logger = get_ml_logger()
        self._classifier: Pipeline | None = None
        self._anomaly_detector: Any | None = None

    def _load_artifacts(self) -> tuple[Pipeline, Any]:
        classifier_path = self.config.artifact_dir / self.config.classifier_model_filename
        anomaly_path = self.config.artifact_dir / self.config.anomaly_model_filename
        if self._classifier is None:
            self._classifier = self.persistence.load(classifier_path)
        if self._anomaly_detector is None:
            self._anomaly_detector = self.persistence.load(anomaly_path)
        return self._classifier, self._anomaly_detector

    def predict(self, payload: dict[str, float]) -> PredictionOutput:
        classifier, anomaly_detector = self._load_artifacts()
        frame = engineer_features(build_feature_frame(payload))
        probabilities = classifier.predict_proba(frame)[0]
        prediction_index = int(np.argmax(probabilities))
        prediction = 'positive' if prediction_index == 1 else 'negative'
        confidence = float(np.max(probabilities))

        anomaly_label = anomaly_detector.predict(frame)[0]
        anomaly_score = float(anomaly_detector.decision_function(frame)[0])
        anomaly_text = 'anomaly' if anomaly_label == -1 else 'normal'

        analytics = {
            'feature_sum': float(frame['feature_sum'].iloc[0]),
            'feature_mean': float(frame['feature_mean'].iloc[0]),
            'feature_range': float(frame['feature_range'].iloc[0]),
        }

        self.logger.info('prediction_complete prediction=%s confidence=%.4f anomaly_score=%.4f', prediction, confidence, anomaly_score)

        return PredictionOutput(
            prediction=prediction,
            anomaly_label=anomaly_text,
            confidence=confidence,
            anomaly_score=anomaly_score,
            model_version=self.config.model_version,
            analytics=analytics,
        )
