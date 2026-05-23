from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from sklearn.pipeline import Pipeline

from ml_engine.analytics import build_summary
from ml_engine.config import MLConfig
from ml_engine.data.preprocessing import build_feature_frame
from ml_engine.features.engineering import engineer_features
from ml_engine.models.persistence import ModelPersistence
from ml_engine.utils.logging import get_ml_logger


@dataclass(slots=True)
class PredictionResult:
    prediction: str
    anomaly_label: str
    confidence: float
    anomaly_score: float
    model_version: str
    analytics: dict[str, Any]


class PredictiveModel:
    def __init__(self, classifier_path: Path | None = None, anomaly_path: Path | None = None, config: MLConfig | None = None) -> None:
        self.config = config or MLConfig()
        self.persistence = ModelPersistence(self.config.artifact_dir)
        self.classifier_path = classifier_path or (self.config.artifact_dir / self.config.classifier_model_filename)
        self.anomaly_path = anomaly_path or (self.config.artifact_dir / self.config.anomaly_model_filename)
        self.classifier: Pipeline | None = None
        self.anomaly_detector: Any | None = None
        self.logger = get_ml_logger()

    def load(self) -> tuple[Pipeline, Any]:
        if self.classifier is None:
            self.classifier = self._load_or_bootstrap(self.classifier_path)
        if self.anomaly_detector is None:
            self.anomaly_detector = self._load_or_bootstrap(self.anomaly_path)
        return self.classifier, self.anomaly_detector

    def _load_or_bootstrap(self, model_path: Path) -> Any:
        try:
            return self.persistence.load(model_path)
        except FileNotFoundError:
            from ml_engine.pipelines.training_pipeline import TrainingPipeline

            dataset_path = Path(__file__).resolve().parents[1] / 'data' / 'sample_dataset.csv'
            if not dataset_path.exists():
                raise

            training_pipeline = TrainingPipeline(config=self.config)
            training_pipeline.train_from_dataset(dataset_path)
            return self.persistence.load(model_path)

    def predict(self, payload: dict[str, float]) -> PredictionResult:
        classifier, anomaly_detector = self.load()
        frame = engineer_features(build_feature_frame(payload))
        probabilities = classifier.predict_proba(frame)[0]
        confidence = float(np.max(probabilities))
        prediction_index = int(np.argmax(probabilities))
        prediction = 'positive' if prediction_index == 1 else 'negative'

        anomaly_state = anomaly_detector.predict(frame)[0]
        anomaly_score = float(anomaly_detector.decision_function(frame)[0])

        analytics = build_summary(frame).feature_summary
        self.logger.info('prediction_complete prediction=%s confidence=%.4f anomaly_score=%.4f', prediction, confidence, anomaly_score)

        return PredictionResult(
            prediction=prediction,
            anomaly_label='anomaly' if anomaly_state == -1 else 'normal',
            confidence=confidence,
            anomaly_score=anomaly_score,
            model_version=self.config.model_version,
            analytics=analytics,
        )
