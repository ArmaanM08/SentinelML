from dataclasses import dataclass
from pathlib import Path
from dataclasses import field


@dataclass(slots=True)
class MLConfig:
    artifact_dir: Path = field(default_factory=lambda: Path(__file__).resolve().parents[1] / "artifacts")
    classifier_model_filename: str = "sentinelml_classifier.joblib"
    anomaly_model_filename: str = "sentinelml_anomaly.joblib"
    accuracy_report_filename: str = "sentinelml_accuracy_report.json"
    model_version: str = "v1"
    random_state: int = 42
    shap_background_sample_size: int = 64
