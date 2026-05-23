from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy.orm import Session

from app.models.automation import AutomationAlert, AutomationJob, WorkflowHistory


class WorkflowService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def start_workflow(self, workflow_name: str, step_name: str, payload: dict | None = None) -> WorkflowHistory:
        history = WorkflowHistory(
            workflow_name=workflow_name,
            step_name=step_name,
            status='started',
            run_id=str(uuid4()),
            details=payload or {},
            duration_seconds=0.0,
        )
        self.db.add(history)
        self.db.commit()
        self.db.refresh(history)
        return history

    def complete_workflow(self, history: WorkflowHistory, details: dict | None = None, duration_seconds: float = 0.0) -> WorkflowHistory:
        history.status = 'completed'
        history.details = details or history.details
        history.duration_seconds = duration_seconds
        self.db.add(history)
        self.db.commit()
        self.db.refresh(history)
        return history

    def create_job(self, job_type: str, schedule_expression: str, payload: dict | None = None) -> AutomationJob:
        job = AutomationJob(job_type=job_type, status='queued', schedule_expression=schedule_expression, payload=payload or {})
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)
        return job

    def create_alert(self, alert_type: str, title: str, message: str, severity: str, threshold_value: float, observed_value: float) -> AutomationAlert:
        alert = AutomationAlert(
            alert_type=alert_type,
            title=title,
            message=message,
            severity=severity,
            threshold_value=threshold_value,
            observed_value=observed_value,
            status='open',
        )
        self.db.add(alert)
        self.db.commit()
        self.db.refresh(alert)
        return alert
