from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.exceptions import UploadProcessingError, UploadValidationError
from app.core.gemini_exceptions import GeminiServiceError
from app.core.logging import configure_logging
from app.middleware.auth import AuthMiddleware
from app.db.session import init_db

configure_logging()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    debug=settings.app_debug,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    # If a wildcard origin is requested or we're running in non-production
    # allow the origin regex to match any host so browsers stop blocking
    # preflight requests. This keeps behavior permissive for local dev
    # while still allowing explicit origin lists in production.
    **({"allow_origin_regex": ".*"} if ("*" in settings.cors_origins or settings.app_env != "production") else {}),
)
app.add_middleware(AuthMiddleware)

app.include_router(api_router, prefix="/api/v1")


@app.exception_handler(UploadValidationError)
def handle_upload_validation_error(_: Request, exc: UploadValidationError) -> JSONResponse:
    return JSONResponse(status_code=400, content={"detail": str(exc)})


@app.exception_handler(UploadProcessingError)
def handle_upload_processing_error(_: Request, exc: UploadProcessingError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": str(exc)})


@app.exception_handler(GeminiServiceError)
def handle_gemini_error(_: Request, exc: GeminiServiceError) -> JSONResponse:
    return JSONResponse(status_code=502, content={"detail": str(exc)})


@app.exception_handler(Exception)
def handle_generic_error(_: Request, exc: Exception) -> JSONResponse:
    if isinstance(exc, (HTTPException, StarletteHTTPException)):
        raise exc
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.get("/", tags=["root"])
def root() -> dict[str, str]:
    return {"message": f"{settings.app_name} is running"}
