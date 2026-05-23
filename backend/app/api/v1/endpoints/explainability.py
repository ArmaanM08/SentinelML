from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.schemas.explainability import ExplainRequest, ExplainResponse, ExplainLogListItem
from app.services.explainability_service import ExplainabilityService

router = APIRouter(prefix='/explainability', tags=['explainability'])


@router.post('', response_model=ExplainResponse)
def explain(payload: ExplainRequest, db: Session = Depends(get_db), user=Depends(get_current_user)) -> ExplainResponse:
    return ExplainabilityService(db).explain(payload, user_id=user.id)


@router.get('/logs', response_model=list[ExplainLogListItem])
def list_logs(db: Session = Depends(get_db), user=Depends(get_current_user)) -> list[ExplainLogListItem]:
    logs = ExplainabilityService(db).get_logs()
    return [
        ExplainLogListItem(
            id=log.id,
            prediction_id=log.prediction_id,
            method=log.method,
            explanation_text=log.explanation_text,
            confidence_score=log.confidence_score,
            feature_importance=log.feature_importance,
            created_at=log.created_at.isoformat(),
        )
        for log in logs
    ]
