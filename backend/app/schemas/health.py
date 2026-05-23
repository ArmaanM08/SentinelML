from pydantic import BaseModel


class ServiceStatusDetail(BaseModel):
    status: str
    latency_ms: float | None = None
    details: str | None = None


class HealthResponse(BaseModel):
    status: str
    service: str
    timestamp: str
    version: str = "0.1.0"
    database: ServiceStatusDetail | None = None
    redis: ServiceStatusDetail | None = None
    uptime_seconds: float | None = None
