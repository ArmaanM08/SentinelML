from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.automation import AutomationAlert, AutomationJob, AutomationReport, WorkflowHistory


@dataclass(slots=True)
class SystemSnapshot:
    cpu_percent: float
    memory_percent: float
    disk_percent: float
    open_alerts: int
    queued_jobs: int
    recent_reports: int
    workflows_last_24h: int
    status: str


class MonitoringService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def collect(self) -> SystemSnapshot:
        try:
            import psutil

            cpu_percent = float(psutil.cpu_percent(interval=0.1))
            memory_percent = float(psutil.virtual_memory().percent)
            disk_percent = float(psutil.disk_usage('/').percent)
        except Exception:
            cpu_percent = 0.0
            memory_percent = 0.0
            disk_percent = 0.0

        open_alerts = self.db.query(AutomationAlert).filter(AutomationAlert.status == 'open').count()
        queued_jobs = self.db.query(AutomationJob).filter(AutomationJob.status.in_(['queued', 'running'])).count()
        recent_reports = self.db.query(AutomationReport).count()
        workflows_last_24h = self.db.query(WorkflowHistory).filter(
            WorkflowHistory.created_at >= datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        ).count()
        status = 'healthy'
        if cpu_percent > 85 or memory_percent > 85 or open_alerts > 0:
            status = 'degraded'
        return SystemSnapshot(cpu_percent, memory_percent, disk_percent, open_alerts, queued_jobs, recent_reports, workflows_last_24h, status)
