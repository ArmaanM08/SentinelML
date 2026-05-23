from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import shap
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.explanation_log import ExplanationLog
from app.models.prediction import PredictionRecord
from app.schemas.explainability import ExplainRequest, ExplainResponse
from app.utils.explainability import build_breakdown, confidence_label, render_narrative, top_features
from ml_engine.config import MLConfig
from ml_engine.pipelines.inference_pipeline import PredictiveModel
from ml_engine.models.persistence import ModelPersistence


class ExplainabilityService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.config = MLConfig()
        self.persistence = ModelPersistence(self.config.artifact_dir)

    def explain(self, payload: ExplainRequest, user_id: int | None = None) -> ExplainResponse:
        prediction_record, should_store_log = self._resolve_prediction(payload)
        model = PredictiveModel(config=self.config)
        classifier, _ = model.load()

        feature_payload = payload.features or dict(prediction_record.input_payload.get('features', {}))
        if not feature_payload:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='No features available for explanation')

        feature_frame = pd.DataFrame([feature_payload])
        background = self._build_background_frame(feature_frame)
        transformed_background = classifier.named_steps['preprocess'].transform(background)
        transformed_features = classifier.named_steps['preprocess'].transform(feature_frame)
        model_step = classifier.named_steps['model']

        explainer = shap.TreeExplainer(model_step, transformed_background)
        shap_values = explainer.shap_values(transformed_features)

        if isinstance(shap_values, list):
            shap_vector = np.array(shap_values[1][0] if len(shap_values) > 1 else shap_values[0][0])
            expected_raw = explainer.expected_value
            if isinstance(expected_raw, (list, np.ndarray)):
                expected_value = float(expected_raw[1] if len(expected_raw) > 1 else expected_raw[0])
            else:
                expected_value = float(expected_raw)
        else:
            shap_vector = np.array(shap_values[0])
            expected_raw = explainer.expected_value
            if isinstance(expected_raw, (list, np.ndarray)):
                expected_value = float(expected_raw[0])
            else:
                expected_value = float(expected_raw)

        shap_vector = np.asarray(shap_vector).reshape(-1)
        feature_names = list(feature_payload.keys())
        feature_importance = {feature_names[index]: float(shap_vector[index]) for index in range(len(feature_names))}
        prediction_probabilities = classifier.predict_proba(feature_frame)[0]
        predicted_index = int(np.argmax(prediction_probabilities))
        prediction_label = 'positive' if predicted_index == 1 else 'negative'
        confidence = float(np.max(prediction_probabilities))

        explanation_text = render_narrative(prediction_label, confidence, feature_importance)
        top_positive, top_negative = top_features(feature_importance)
        breakdown = build_breakdown(feature_importance)
        confidence_text = confidence_label(confidence)

        log = None
        if should_store_log:
            log = ExplanationLog(
                prediction_id=prediction_record.id,
                method='shap',
                explanation_text=explanation_text,
                confidence_score=confidence,
                feature_importance=feature_importance,
            )
            self.db.add(log)
            self.db.commit()
            self.db.refresh(log)

        return ExplainResponse(
            prediction_id=prediction_record.id,
            method='shap',
            prediction=prediction_label,
            confidence=confidence,
            explanation=explanation_text,
            feature_importance=feature_importance,
            feature_breakdown=breakdown,
            confidence_label=confidence_text,
            confidence_score=confidence,
            top_positive_features=top_positive,
            top_negative_features=top_negative,
            cached=False,
            explanation_log_id=log.id if log else None,
            narrative=self._build_narrative(prediction_record, explanation_text, expected_value),
        )

    def get_logs(self, limit: int = 25) -> list[ExplanationLog]:
        return self.db.query(ExplanationLog).order_by(ExplanationLog.created_at.desc()).limit(limit).all()

    def _resolve_prediction(self, payload: ExplainRequest) -> tuple[PredictionRecord, bool]:
        if payload.prediction_id is None:
            if not payload.features:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='prediction_id or features are required')
            synthetic = PredictionRecord(
                input_payload={'features': payload.features},
                prediction='positive',
                confidence=0.0,
                anomaly_label='normal',
                anomaly_score=0.0,
                model_version=self.config.model_version,
                analytics={},
            )
            return synthetic, False

        prediction = self.db.get(PredictionRecord, payload.prediction_id)
        if not prediction:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Prediction not found')
        return prediction, True

    def _build_background_frame(self, feature_frame: pd.DataFrame) -> pd.DataFrame:
        feature_rows = max(4, min(self.config.shap_background_sample_size, len(feature_frame) * 4))
        repeated = pd.concat([feature_frame] * feature_rows, ignore_index=True)
        noise = np.random.default_rng(self.config.random_state).normal(0, 0.01, size=repeated.shape)
        return repeated + noise

    def _build_narrative(self, prediction_record: PredictionRecord, explanation_text: str, expected_value: float) -> str:
        return (
            f"Prediction {prediction_record.id} was explained using SHAP. "
            f"Model baseline value was {expected_value:.4f}. {explanation_text}"
        )
