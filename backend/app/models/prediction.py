from datetime import datetime

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class PredictionRecord(Base):
    __tablename__ = "prediction_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    input_payload: Mapped[dict] = mapped_column(JSON, nullable=False)
    prediction: Mapped[str] = mapped_column(String(64), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    anomaly_label: Mapped[str] = mapped_column(String(32), nullable=False, default="normal")
    anomaly_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    model_version: Mapped[str] = mapped_column(String(64), nullable=False, default="baseline")
    analytics: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    user_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    upload_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("file_uploads.id"), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="predictions")
    upload = relationship("FileUpload", back_populates="predictions")
    logs = relationship("PredictionLog", back_populates="prediction", cascade="all, delete-orphan")
    explanations = relationship("ExplanationLog", back_populates="prediction", cascade="all, delete-orphan")
