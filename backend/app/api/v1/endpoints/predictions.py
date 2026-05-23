from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.schemas.prediction import PredictionMetricsResponse, PredictionRequest, PredictionResponse, RetrainRequest, RetrainResponse
from app.services.prediction_service import PredictionService

router = APIRouter()


@router.post("", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
def create_prediction(
    payload: PredictionRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
) -> PredictionResponse:
    service = PredictionService(db)
    return service.predict(payload, user_id=user.id)


@router.post("/retrain", response_model=RetrainResponse)
def retrain_model(
    payload: RetrainRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
) -> RetrainResponse:
    return PredictionService(db).retrain(payload.dataset_path)


@router.get("/metrics", response_model=PredictionMetricsResponse)
def get_metrics(db: Session = Depends(get_db), user=Depends(get_current_user)) -> PredictionMetricsResponse:
    return PredictionService(db).metrics()
