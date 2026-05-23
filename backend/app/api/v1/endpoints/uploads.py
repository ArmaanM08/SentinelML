from __future__ import annotations

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.schemas.upload import UploadBundleResponse, UploadListItem, UploadResponse
from app.services.upload_service import UploadService

router = APIRouter(prefix="/uploads", tags=["uploads"])


@router.post("", response_model=UploadBundleResponse, status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
) -> UploadBundleResponse:
    service = UploadService(db)
    upload, processed = await service.create_upload(file, user_id=user.id)
    return UploadBundleResponse(upload=upload, processed=processed)


@router.get("", response_model=list[UploadListItem])
def list_uploads(db: Session = Depends(get_db), user=Depends(get_current_user)) -> list[UploadListItem]:
    return UploadService(db).list_uploads()


@router.get("/{upload_id}", response_model=UploadResponse)
def get_upload(upload_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)) -> UploadResponse:
    return UploadService(db).get_upload(upload_id)


@router.delete("/{upload_id}", status_code=status.HTTP_200_OK)
def delete_upload(upload_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)) -> dict:
    service = UploadService(db)
    service.delete_upload(upload_id, user)
    return {"deleted": True}


@router.delete("", status_code=status.HTTP_200_OK)
def delete_all_uploads(db: Session = Depends(get_db), user=Depends(get_current_user)) -> dict:
    service = UploadService(db)
    deleted = service.delete_all_uploads(user)
    return {"deleted": deleted}
