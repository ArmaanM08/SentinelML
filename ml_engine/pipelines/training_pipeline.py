from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from ml_engine.analytics import build_summary
from ml_engine.config import MLConfig
from ml_engine.data.preprocessing import FEATURE_COLUMNS, clean_dataframe, load_dataset, split_features_target
from ml_engine.features.engineering import engineer_features
from ml_engine.metrics.evaluation import EvaluationReport, build_evaluation_report
from ml_engine.models.anomaly_model import AnomalyModelConfig, build_anomaly_model
from ml_engine.models.classification_model import ClassificationModelConfig, build_classification_model
from ml_engine.models.persistence import ModelPersistence
from ml_engine.utils.logging import get_ml_logger


@dataclass(slots=True)
class TrainingOutput:
    classifier_path: str
    anomaly_path: str
    accuracy_report: EvaluationReport
    rows_trained: int
    summary: dict[str, object]


class TrainingPipeline:
    def __init__(self, config: MLConfig | None = None) -> None:
        self.config = config or MLConfig()
        self.persistence = ModelPersistence(self.config.artifact_dir)
        self.logger = get_ml_logger()

    def build_preprocessing_pipeline(self) -> ColumnTransformer:
        return ColumnTransformer(
            transformers=[
                (
                    'numeric',
                    Pipeline(
                        steps=[
                            ('imputer', SimpleImputer(strategy='median')),
                            ('scaler', StandardScaler()),
                        ]
                    ),
                    FEATURE_COLUMNS,
                )
            ],
            remainder='drop',
        )

    def train_from_dataset(self, dataset_path: Path) -> TrainingOutput:
        dataset = load_dataset(dataset_path)
        return self.train(dataset)

    def train(self, dataset: pd.DataFrame) -> TrainingOutput:
        cleaned = clean_dataframe(dataset)
        engineered = engineer_features(cleaned)
        features, target = split_features_target(engineered[['feature_a', 'feature_b', 'feature_c', 'target']])

        x_train, x_test, y_train, y_test = train_test_split(
            features,
            target,
            test_size=0.25,
            random_state=self.config.random_state,
            stratify=target,
        )

        classifier_pipeline = Pipeline(
            steps=[
                ('preprocess', self.build_preprocessing_pipeline()),
                ('model', build_classification_model(ClassificationModelConfig(random_state=self.config.random_state))),
            ]
        )
        classifier_pipeline.fit(x_train, y_train)

        x_test_engineered = engineer_features(x_test)
        y_pred = classifier_pipeline.predict(x_test_engineered)
        y_scores = classifier_pipeline.predict_proba(x_test_engineered)[:, 1]
        accuracy_report = build_evaluation_report(y_test, y_pred, y_scores)

        anomaly_detector = build_anomaly_model(AnomalyModelConfig(random_state=self.config.random_state))
        anomaly_detector.fit(engineer_features(x_train))

        classifier_path = self.persistence.save(classifier_pipeline, self.config.classifier_model_filename)
        anomaly_path = self.persistence.save(anomaly_detector, self.config.anomaly_model_filename)

        report_path = self.persistence.artifact_dir / self.config.accuracy_report_filename
        report_path.write_text(
            pd.Series(
                {
                    'accuracy': accuracy_report.accuracy,
                    'roc_auc': accuracy_report.roc_auc,
                    'confusion_matrix': accuracy_report.confusion_matrix,
                    'classification_report': accuracy_report.classification_report,
                }
            ).to_json(indent=2),
            encoding='utf-8',
        )

        analytics_summary = build_summary(cleaned)
        summary = {
            'feature_summary': analytics_summary.feature_summary,
            'target_distribution': analytics_summary.target_distribution,
        }
        self.logger.info('training_complete rows=%s accuracy=%.4f', len(dataset), accuracy_report.accuracy)

        return TrainingOutput(
            classifier_path=str(classifier_path),
            anomaly_path=str(anomaly_path),
            accuracy_report=accuracy_report,
            rows_trained=len(dataset),
            summary=summary,
        )
