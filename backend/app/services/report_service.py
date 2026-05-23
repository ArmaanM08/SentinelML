from __future__ import annotations

from datetime import datetime
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.automation import AutomationReport
from app.services.prediction_service import PredictionService
from app.utils.storage import ensure_directory, project_root


class ReportService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def build_daily_report(self) -> AutomationReport:
        metrics = PredictionService(self.db).metrics()
        report_dir = ensure_directory(project_root() / 'storage' / 'reports')
        report_path = report_dir / f"automation_report_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.md"

        content = f"""# SentinelML Automated Report

- Total predictions: {metrics.total_predictions}
- Positive rate: {metrics.positive_rate:.2%}
- Average confidence: {metrics.average_confidence:.2%}
- Anomaly rate: {metrics.anomaly_rate:.2%}
- Generated at: {datetime.utcnow().isoformat()}Z
"""
        report_path.write_text(content, encoding='utf-8')

        report = AutomationReport(
            report_type='daily_operations',
            title='Automated Operations Report',
            file_path=str(report_path),
            summary={
                'total_predictions': metrics.total_predictions,
                'positive_rate': metrics.positive_rate,
                'average_confidence': metrics.average_confidence,
                'anomaly_rate': metrics.anomaly_rate,
            },
        )
        self.db.add(report)
        self.db.commit()
        self.db.refresh(report)
        return report
