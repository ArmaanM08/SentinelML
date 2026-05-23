from __future__ import annotations

from celery.schedules import crontab

from app.core.config import settings
from app.automation.celery_app import celery_app


def parse_cron_expression(expression: str) -> crontab:
    minute, hour, day_of_month, month_of_year, day_of_week = expression.split()
    return crontab(minute=minute, hour=hour, day_of_month=day_of_month, month_of_year=month_of_year, day_of_week=day_of_week)


celery_app.conf.beat_schedule = {
    'scheduled-retraining': {
        'task': 'app.automation.tasks.run_scheduled_retraining',
        'schedule': parse_cron_expression(settings.automation_retrain_cron),
    },
    'scheduled-report-generation': {
        'task': 'app.automation.tasks.generate_automated_report',
        'schedule': parse_cron_expression(settings.automation_report_cron),
    },
    'scheduled-monitoring': {
        'task': 'app.automation.tasks.collect_system_snapshot',
        'schedule': parse_cron_expression(settings.automation_monitor_cron),
    },
}
