from __future__ import annotations

from pathlib import Path

import pandas as pd
from sqlalchemy.orm import Session

from app.models.prediction import PredictionRecord
from app.models.prediction_log import PredictionLog
from ml_engine.config import MLConfig
from ml_engine.pipelines.inference_pipeline import PredictiveModel


class BatchPredictionService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.ml_config = MLConfig()

    def predict_on_dataset(self, dataset_path: str, upload_id: int | None = None, user_id: int | None = None) -> dict:
        """
        Load a CSV, make predictions on every row, and store in prediction_records.
        Returns: {"rows_predicted": int, "predictions_stored": int}
        """
        try:
            frame = pd.read_csv(dataset_path)
        except Exception as e:
            raise ValueError(f"Failed to read dataset: {e}")

        if frame.empty:
            return {"rows_predicted": 0, "predictions_stored": 0}

        # Ensure required feature columns exist
        required_cols = {"feature_a", "feature_b", "feature_c"}
        available_cols = set(frame.columns)
        missing = required_cols - available_cols

        if missing:
            # If some features are missing, we can't predict
            raise ValueError(f"Dataset missing required features: {missing}")

        model = PredictiveModel(config=self.ml_config)
        stored_count = 0

        for idx, row in frame.iterrows():
            try:
                features = {col: float(row[col]) for col in required_cols}
                result = model.predict(features)

                record = PredictionRecord(
                    input_payload={"features": features},
                    prediction=result.prediction,
                    confidence=result.confidence,
                    anomaly_label=result.anomaly_label,
                    anomaly_score=result.anomaly_score,
                    model_version=result.model_version,
                    analytics=result.analytics,
                    user_id=user_id,
                    upload_id=upload_id,
                )
                self.db.add(record)
                stored_count += 1

                if stored_count % 100 == 0:
                    self.db.commit()

            except Exception as e:
                # Log but continue with next row
                self.db.add(
                    PredictionLog(
                        upload_id=upload_id,
                        level="warning",
                        message=f"Batch prediction failed for row {idx}: {str(e)}",
                    )
                )
                continue

        self.db.commit()
        return {"rows_predicted": len(frame), "predictions_stored": stored_count}
