from dataclasses import dataclass


@dataclass(slots=True)
class TrainingArtifact:
    model_path: str
    feature_names: list[str]
    metric_name: str
    metric_value: float
