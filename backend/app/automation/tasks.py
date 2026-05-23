from __future__ import annotations

from datetime import datetime

from app.automation.celery_app import celery_app
from app.core.automation_logging import configure_automation_logging
from app.db.session import SessionLocal
from app.services.monitoring_service import MonitoringService
from app.services.notification_service import NotificationService
from app.services.prediction_service import PredictionService
from app.services.report_service import ReportService
from app.services.workflow_service import WorkflowService

logger = configure_automation_logging()


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def run_scheduled_retraining(self):
    db = SessionLocal()
    try:
        workflow = WorkflowService(db).start_workflow('retraining', 'start', {'trigger': 'scheduler'})
        result = PredictionService(db).retrain()
        WorkflowService(db).complete_workflow(workflow, {'classifier_path': result.classifier_path, 'accuracy': result.accuracy}, 0.0)
        logger.info('scheduled retraining complete accuracy=%s', result.accuracy)
        return {'status': 'completed', 'accuracy': result.accuracy}
    except Exception as exc:  # pragma: no cover - background failure path
        logger.exception('scheduled retraining failed')
        raise self.retry(exc=exc)
    finally:
        db.close()


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def generate_automated_report(self):
    db = SessionLocal()
    try:
        report = ReportService(db).build_daily_report()
        logger.info('report generated path=%s', report.file_path)
        return {'status': 'completed', 'report_path': report.file_path}
    except Exception as exc:  # pragma: no cover
        logger.exception('report generation failed')
        raise self.retry(exc=exc)
    finally:
        db.close()


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def collect_system_snapshot(self):
    db = SessionLocal()
    try:
        snapshot = MonitoringService(db).collect()
        logger.info('monitor snapshot status=%s cpu=%s memory=%s', snapshot.status, snapshot.cpu_percent, snapshot.memory_percent)
        if snapshot.status != 'healthy':
            NotificationService().send_email(
                subject='SentinelML system alert',
                body=f'System status is {snapshot.status}. CPU={snapshot.cpu_percent} Memory={snapshot.memory_percent}',
            )
        return snapshot.__dict__
    except Exception as exc:  # pragma: no cover
        logger.exception('monitoring snapshot failed')
        raise self.retry(exc=exc)
    finally:
        db.close()


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def check_prediction_thresholds(self, prediction_metrics: dict | None = None):
    db = SessionLocal()
    try:
        metrics = prediction_metrics or PredictionService(db).metrics().model_dump()
        alert_threshold = 0.75
        if float(metrics.get('anomaly_rate', 0.0)) >= alert_threshold:
            WorkflowService(db).create_alert(
                'anomaly_rate',
                'High anomaly rate detected',
                'Anomaly rate crossed the configured threshold.',
                'critical',
                alert_threshold,
                float(metrics.get('anomaly_rate', 0.0)),
            )
            NotificationService().send_email(
                subject='SentinelML anomaly alert',
                body=f"Anomaly rate is {metrics.get('anomaly_rate', 0.0):.2%}, which is above the threshold.",
            )
        return {'status': 'checked', 'metrics': metrics}
    except Exception as exc:  # pragma: no cover
        logger.exception('threshold check failed')
        raise self.retry(exc=exc)
    finally:
        db.close()


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def batch_predict_on_upload(self, dataset_path: str, upload_id: int, user_id: int | None = None):
    """Batch predict on all rows of an uploaded dataset."""
    from app.services.batch_prediction_service import BatchPredictionService
    db = SessionLocal()
    try:
        result = BatchPredictionService(db).predict_on_dataset(dataset_path, upload_id=upload_id, user_id=user_id)
        logger.info('batch predictions complete upload_id=%s rows_predicted=%s stored=%s', upload_id, result['rows_predicted'], result['predictions_stored'])
        return result
    except Exception as exc:
        logger.exception('batch prediction failed upload_id=%s', upload_id)
        raise self.retry(exc=exc)
    finally:
        db.close()
