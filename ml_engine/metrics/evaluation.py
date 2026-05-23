from __future__ import annotations

from dataclasses import dataclass

import pandas as pd
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_auc_score


@dataclass(slots=True)
class EvaluationReport:
    accuracy: float
    roc_auc: float
    confusion_matrix: list[list[int]]
    classification_report: dict[str, dict[str, float]]


def build_evaluation_report(y_true, y_pred, y_scores=None) -> EvaluationReport:
    accuracy = float(accuracy_score(y_true, y_pred))
    roc_auc = float(roc_auc_score(y_true, y_scores)) if y_scores is not None else 0.0
    report = classification_report(y_true, y_pred, output_dict=True, zero_division=0)
    matrix = confusion_matrix(y_true, y_pred).tolist()
    return EvaluationReport(
        accuracy=accuracy,
        roc_auc=roc_auc,
        confusion_matrix=matrix,
        classification_report=report,
    )
