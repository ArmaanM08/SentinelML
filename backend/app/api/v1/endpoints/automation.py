from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db, require_role
from app.automation.tasks import check_prediction_thresholds, collect_system_snapshot, generate_automated_report, run_scheduled_retraining
from app.models.automation import AutomationAlert, AutomationJob, AutomationReport, WorkflowHistory
from app.services.monitoring_service import MonitoringService
from app.services.workflow_service import WorkflowService

router = APIRouter(prefix='/automation', tags=['automation'])


@router.post('/retrain')
def trigger_retraining(db: Session = Depends(get_db), user=Depends(require_role('admin'))):
    task = run_scheduled_retraining.delay()
    WorkflowService(db).create_job('retraining', 'manual', {'task_id': task.id, 'trigger': 'manual'})
    return {'task_id': task.id, 'status': 'queued'}


@router.post('/reports')
def trigger_report(db: Session = Depends(get_db), user=Depends(require_role('admin'))):
    task = generate_automated_report.delay()
    WorkflowService(db).create_job('report_generation', 'manual', {'task_id': task.id, 'trigger': 'manual'})
    return {'task_id': task.id, 'status': 'queued'}


@router.post('/monitor')
def trigger_monitoring(db: Session = Depends(get_db), user=Depends(require_role('admin'))):
    task = collect_system_snapshot.delay()
    WorkflowService(db).create_job('monitoring', 'manual', {'task_id': task.id, 'trigger': 'manual'})
    return {'task_id': task.id, 'status': 'queued'}


@router.post('/alerts/check')
def trigger_alert_check(db: Session = Depends(get_db), user=Depends(require_role('admin'))):
    task = check_prediction_thresholds.delay()
    WorkflowService(db).create_job('alert_check', 'manual', {'task_id': task.id, 'trigger': 'manual'})
    return {'task_id': task.id, 'status': 'queued'}


@router.get('/status')
def automation_status(db: Session = Depends(get_db), user=Depends(get_current_user)):
    snapshot = MonitoringService(db).collect()
    return {
        'status': snapshot.status,
        'cpu_percent': snapshot.cpu_percent,
        'memory_percent': snapshot.memory_percent,
        'disk_percent': snapshot.disk_percent,
        'open_alerts': snapshot.open_alerts,
        'queued_jobs': snapshot.queued_jobs,
        'recent_reports': snapshot.recent_reports,
        'workflows_last_24h': snapshot.workflows_last_24h,
    }


@router.get('/history')
def workflow_history(db: Session = Depends(get_db), user=Depends(get_current_user)):
    rows = db.query(WorkflowHistory).order_by(WorkflowHistory.created_at.desc()).limit(50).all()
    return [
        {
            'id': row.id,
            'workflow_name': row.workflow_name,
            'step_name': row.step_name,
            'status': row.status,
            'run_id': row.run_id,
            'details': row.details,
            'duration_seconds': row.duration_seconds,
            'created_at': row.created_at.isoformat(),
        }
        for row in rows
    ]


@router.get('/alerts')
def alerts(db: Session = Depends(get_db), user=Depends(get_current_user)):
    rows = db.query(AutomationAlert).order_by(AutomationAlert.created_at.desc()).limit(50).all()
    return [
        {
            'id': row.id,
            'alert_type': row.alert_type,
            'title': row.title,
            'message': row.message,
            'severity': row.severity,
            'threshold_value': row.threshold_value,
            'observed_value': row.observed_value,
            'status': row.status,
            'created_at': row.created_at.isoformat(),
        }
        for row in rows
    ]


@router.get('/reports')
def reports(db: Session = Depends(get_db), user=Depends(get_current_user)):
    rows = db.query(AutomationReport).order_by(AutomationReport.generated_at.desc()).limit(20).all()
    return [
        {
            'id': row.id,
            'report_type': row.report_type,
            'title': row.title,
            'file_path': row.file_path,
            'summary': row.summary,
            'generated_at': row.generated_at.isoformat(),
        }
        for row in rows
    ]
