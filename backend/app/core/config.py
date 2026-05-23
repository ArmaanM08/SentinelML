from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = Field(default="SentinelML")
    app_env: str = Field(default="development")
    app_debug: bool = Field(default=True)
    backend_host: str = Field(default="0.0.0.0")
    backend_port: int = Field(default=8000)
    backend_cors_origins: str = Field(default="http://localhost:5173")
    database_url: str = Field(
        default="postgresql+psycopg://sentinelml:sentinelml_password@localhost:5432/sentinelml"
    )
    jwt_secret_key: str = Field(default="change-me-in-production")
    jwt_algorithm: str = Field(default="HS256")
    jwt_expiration_minutes: int = Field(default=60)
    upload_storage_dir: str = Field(default="storage/uploads")
    processed_storage_dir: str = Field(default="storage/processed")
    upload_max_bytes: int = Field(default=25 * 1024 * 1024)
    gemini_api_key: str = Field(default="")
    gemini_model: str = Field(default="gemini-1.5-flash")
    gemini_temperature: float = Field(default=0.4)
    gemini_cache_ttl_minutes: int = Field(default=1440)
    shap_background_sample_size: int = Field(default=64)
    explanation_cache_ttl_minutes: int = Field(default=10080)
    redis_url: str = Field(default="redis://localhost:6379/0")
    celery_broker_url: str = Field(default="redis://localhost:6379/0")
    celery_result_backend: str = Field(default="redis://localhost:6379/1")
    automation_timezone: str = Field(default="UTC")
    automation_retrain_cron: str = Field(default="0 2 * * *")
    automation_report_cron: str = Field(default="0 4 * * *")
    automation_monitor_cron: str = Field(default="*/15 * * * *")
    automation_alert_threshold: float = Field(default=0.75)
    smtp_host: str = Field(default="")
    smtp_port: int = Field(default=587)
    smtp_username: str = Field(default="")
    smtp_password: str = Field(default="")
    smtp_from_address: str = Field(default="alerts@sentinelml.local")
    alert_recipients: str = Field(default="")

    @property
    def cors_origins(self) -> list[str]:
        raw = self.backend_cors_origins or ""
        # allow a single '*' to mean allow all origins
        if raw.strip() == "*":
            return ["*"]
        # accept comma-separated origins, and tolerate surrounding quotes/brackets
        cleaned = raw.strip().strip('"').strip("'")
        return [origin.strip().strip('"').strip("'") for origin in cleaned.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
