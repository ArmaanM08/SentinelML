from datetime import datetime
import time
import logging

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.health import HealthResponse, ServiceStatusDetail
from app.core.redis_client import get_redis_client

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/health")

_start_time = time.time()


@router.get("", response_model=HealthResponse)
def get_health(db: Session = Depends(get_db)) -> HealthResponse:
    try:
        db_status = _check_database(db)
    except Exception as exc:
        logger.error(f"Database health check failed: {exc}")
        db_status = ServiceStatusDetail(status="unhealthy", details=str(exc))

    try:
        redis_status = _check_redis()
    except Exception as exc:
        logger.error(f"Redis health check failed: {exc}")
        redis_status = ServiceStatusDetail(status="unhealthy", details=str(exc))

    overall_status = "healthy" if db_status.status == "healthy" and redis_status.status == "healthy" else "degraded"
    uptime = time.time() - _start_time

    return HealthResponse(
        status=overall_status,
        service="SentinelML API",
        timestamp=datetime.utcnow().isoformat() + "Z",
        database=db_status,
        redis=redis_status,
        uptime_seconds=uptime,
    )


def _check_database(db: Session) -> ServiceStatusDetail:
    start = time.time()
    try:
        result = db.execute(text("SELECT 1"))
        _ = result.scalar()
        latency = (time.time() - start) * 1000
        return ServiceStatusDetail(status="healthy", latency_ms=latency)
    except Exception as exc:
        return ServiceStatusDetail(status="unhealthy", details=str(exc))


def _check_redis() -> ServiceStatusDetail:
    start = time.time()
    try:
        client = get_redis_client()
        client.ping()
        latency = (time.time() - start) * 1000
        return ServiceStatusDetail(status="healthy", latency_ms=latency)
    except Exception as exc:
        return ServiceStatusDetail(status="unhealthy", details=str(exc))
