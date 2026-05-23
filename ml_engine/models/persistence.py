from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib

from ml_engine.utils.io import ensure_directory


class ModelPersistence:
    def __init__(self, artifact_dir: Path) -> None:
        self.artifact_dir = ensure_directory(artifact_dir)

    def save(self, model: Any, model_name: str) -> Path:
        model_path = self.artifact_dir / model_name
        joblib.dump(model, model_path)
        return model_path

    def load(self, model_path: Path) -> Any:
        return joblib.load(model_path)
