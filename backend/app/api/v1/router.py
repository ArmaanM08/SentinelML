from fastapi import APIRouter

from app.api.v1.endpoints.ai import router as ai_router
from app.api.v1.endpoints.automation import router as automation_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.explainability import router as explainability_router
from app.api.v1.endpoints.health import router as health_router
from app.api.v1.endpoints.predictions import router as predictions_router
from app.api.v1.endpoints.uploads import router as uploads_router

api_router = APIRouter()
api_router.include_router(ai_router)
api_router.include_router(automation_router)
api_router.include_router(explainability_router)
api_router.include_router(auth_router)
api_router.include_router(health_router, tags=["health"])
api_router.include_router(predictions_router, prefix="/predictions", tags=["predictions"])
api_router.include_router(uploads_router)
