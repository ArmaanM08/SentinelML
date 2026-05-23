from __future__ import annotations

from pathlib import Path

import pandas as pd
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.prediction import PredictionRecord
from app.models.prediction_log import PredictionLog
from app.models.upload import FileUpload
from app.schemas.prediction import PredictionMetricsResponse, PredictionRequest, PredictionResponse, RetrainResponse
from ml_engine.config import MLConfig
from ml_engine.pipelines.inference_pipeline import PredictiveModel
from ml_engine.pipelines.training_pipeline import TrainingPipeline


class PredictionService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.ml_config = MLConfig()

    def predict(self, payload: PredictionRequest, user_id: int | None = None) -> PredictionResponse:
        model = PredictiveModel(config=self.ml_config)
        result = model.predict(payload.features)

        record = PredictionRecord(
            input_payload=payload.model_dump(),
            prediction=result.prediction,
            confidence=result.confidence,
            anomaly_label=result.anomaly_label,
            anomaly_score=result.anomaly_score,
            model_version=result.model_version,
            analytics=result.analytics,
            user_id=user_id,
        )
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)

        self.db.add(
            PredictionLog(
                prediction_id=record.id,
                level="info",
                message=f"Prediction generated with confidence {record.confidence:.4f}",
            )
        )
        self.db.commit()

        return PredictionResponse(
            prediction=record.prediction,
            confidence=record.confidence,
            anomaly_label=record.anomaly_label,
            anomaly_score=record.anomaly_score,
            model_version=record.model_version,
            metadata={"record_id": record.id, "feature_count": len(payload.features), "analytics": record.analytics},
        )

    def retrain(self, dataset_path: str | None = None) -> RetrainResponse:
        project_root = Path(__file__).resolve().parents[3]
        path = Path(dataset_path) if dataset_path else project_root / "ml_engine" / "data" / "sample_dataset.csv"
        if not path.exists():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Training dataset not found")

        trainer = TrainingPipeline(config=self.ml_config)
        output = trainer.train_from_dataset(path)

        return RetrainResponse(
            classifier_path=output.classifier_path,
            anomaly_path=output.anomaly_path,
            rows_trained=output.rows_trained,
            accuracy=output.accuracy_report.accuracy,
            roc_auc=output.accuracy_report.roc_auc,
            confusion_matrix=output.accuracy_report.confusion_matrix,
            classification_report=output.accuracy_report.classification_report,
            summary=output.summary,
        )

    def metrics(self) -> PredictionMetricsResponse:
        # If there are no uploads at all, treat the system as having no data
        try:
            uploads_count = self.db.query(FileUpload).count()
        except Exception:
            uploads_count = 0

        if uploads_count == 0:
            return PredictionMetricsResponse(total_predictions=0, positive_rate=0.0, average_confidence=0.0, anomaly_rate=0.0)

        frame = pd.read_sql("SELECT * FROM prediction_records ORDER BY created_at DESC", self.db.bind)
        if frame.empty:
            return PredictionMetricsResponse(total_predictions=0, positive_rate=0.0, average_confidence=0.0, anomaly_rate=0.0)

        total = len(frame)
        positive_rate = float((frame["prediction"] == "positive").mean())
        average_confidence = float(frame["confidence"].mean())
        anomaly_rate = float((frame["anomaly_label"] == "anomaly").mean())
        return PredictionMetricsResponse(
            total_predictions=total,
            positive_rate=positive_rate,
            average_confidence=average_confidence,
            anomaly_rate=anomaly_rate,
        )
