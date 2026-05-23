from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import pandas as pd
from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import UploadProcessingError, UploadValidationError
from app.models.upload import FileUpload
from app.schemas.upload import ProcessedDatasetResponse, UploadListItem, UploadResponse
from app.services.upload_repository import UploadRepository
from app.utils.file_parsers import extract_pdf_pages, read_tabular_file, read_txt_file, standardize_dataframe
from app.utils.file_types import get_file_extension, is_allowed_file
from app.utils.storage import processed_dir, sanitize_filename, uploads_dir
from app.utils.text_processing import clean_text

# Import Celery tasks
from app.automation.tasks import run_scheduled_retraining, batch_predict_on_upload

SUPPORTED_EXTENSIONS = {".csv", ".xlsx", ".xls", ".pdf", ".txt"}


@dataclass(slots=True)
class StoredUpload:
    path: Path
    size: int


class UploadService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repository = UploadRepository(db)

    async def create_upload(self, upload_file: UploadFile, user_id: int | None = None) -> tuple[UploadResponse, ProcessedDatasetResponse]:
        self._validate_upload(upload_file)
        stored = await self._store_upload(upload_file)
        upload_record = self.repository.create_upload(
            FileUpload(
                original_filename=upload_file.filename or "upload",
                stored_filename=stored.path.name,
                file_extension=get_file_extension(upload_file.filename or ""),
                mime_type=upload_file.content_type or "application/octet-stream",
                file_size=stored.size,
                status="processing",
                storage_path=str(stored.path),
                user_id=user_id,
            )
        )
        self.repository.add_log(upload_record.id, "info", "File uploaded and queued for processing")

        processed = self._process_file(upload_record)
        upload_record.status = "completed"
        upload_record.processed_path = processed.output_path
        upload_record.error_message = None
        self.repository.update_upload(upload_record)
        self.repository.add_log(upload_record.id, "info", "File processed successfully")

        # Trigger model retraining and batch predictions in background
        run_scheduled_retraining.delay()
        batch_predict_on_upload.delay(processed.output_path, upload_record.id, user_id=user_id)
        self.repository.add_log(upload_record.id, "info", "Model retraining and batch prediction queued")

        return self._serialize_upload(upload_record), processed

    def list_uploads(self, limit: int = 50) -> list[UploadListItem]:
        uploads = self.repository.list_uploads(limit=limit)
        result: list[UploadListItem] = []
        for upload in uploads:
            result.append(
                UploadListItem(
                    id=upload.id,
                    original_filename=upload.original_filename,
                    file_extension=upload.file_extension,
                    file_size=upload.file_size,
                    status=upload.status,
                    error_message=upload.error_message,
                    created_at=upload.created_at,
                    updated_at=upload.updated_at,
                    processed_rows=self._count_processed_rows(upload.processed_path),
                )
            )
        return result

    def get_upload(self, upload_id: int) -> UploadResponse:
        upload = self.repository.get_upload(upload_id)
        if not upload:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Upload not found")
        return self._serialize_upload(upload)

    def delete_upload(self, upload_id: int, current_user) -> None:
        upload = self.repository.get_upload(upload_id)
        if not upload:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Upload not found")

        # authorization: allow owner or admin
        if upload.user_id and upload.user_id != current_user.id and getattr(current_user, "role", "") != "admin":
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to delete upload")

        # remove files on disk if present
        try:
            path = Path(upload.storage_path)
            path.unlink(missing_ok=True)
        except Exception:
            pass

        if upload.processed_path:
            try:
                Path(upload.processed_path).unlink(missing_ok=True)
            except Exception:
                pass

        self.repository.delete_upload(upload)

    def delete_all_uploads(self, current_user) -> int:
        # only allow admin to remove all uploads
        if getattr(current_user, "role", "") != "admin":
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to delete all uploads")

        # attempt to remove files in uploads and processed directories
        uploads = self.repository.list_uploads(limit=10000)
        for upload in uploads:
            try:
                Path(upload.storage_path).unlink(missing_ok=True)
            except Exception:
                pass
            if upload.processed_path:
                try:
                    Path(upload.processed_path).unlink(missing_ok=True)
                except Exception:
                    pass

        deleted = self.repository.delete_all_uploads()
        return deleted

    def _validate_upload(self, upload_file: UploadFile) -> None:
        if not upload_file.filename:
            raise UploadValidationError("Filename is required")
        if not is_allowed_file(upload_file.filename, upload_file.content_type):
            raise UploadValidationError("Unsupported file type. Allowed: CSV, Excel, PDF, TXT")

    async def _store_upload(self, upload_file: UploadFile) -> StoredUpload:
        target_dir = uploads_dir()
        sanitized_filename = sanitize_filename(upload_file.filename or "upload")
        destination = target_dir / sanitized_filename
        total_bytes = 0

        with destination.open("wb") as destination_stream:
            while True:
                chunk = await upload_file.read(1024 * 1024)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > settings.upload_max_bytes:
                    destination.unlink(missing_ok=True)
                    raise UploadValidationError("File exceeds the maximum allowed size")
                destination_stream.write(chunk)

        await upload_file.close()
        return StoredUpload(path=destination, size=total_bytes)

    def _process_file(self, upload_record: FileUpload) -> ProcessedDatasetResponse:
        file_path = Path(upload_record.storage_path)
        suffix = file_path.suffix.lower()
        if suffix in {".csv", ".xlsx", ".xls"}:
            frame = standardize_dataframe(read_tabular_file(file_path), upload_record.original_filename)
        elif suffix == ".pdf":
            frame = extract_pdf_pages(file_path)
        elif suffix == ".txt":
            frame = read_txt_file(file_path)
        else:
            raise UploadProcessingError(f"Unsupported file extension: {suffix}")

        if frame.empty:
            raise UploadProcessingError("No processable data found in uploaded file")

        frame = self._postprocess_dataframe(frame)
        output_path = processed_dir() / f"upload_{upload_record.id}_processed.csv"
        frame.to_csv(output_path, index=False)

        preview_rows = frame.head(5).to_dict(orient="records")
        return ProcessedDatasetResponse(
            upload_id=upload_record.id,
            output_path=str(output_path),
            rows=len(frame),
            columns=list(frame.columns),
            preview=preview_rows,
        )

    def _postprocess_dataframe(self, frame: pd.DataFrame) -> pd.DataFrame:
        processed = frame.copy()
        for column in processed.columns:
            if processed[column].dtype == object:
                processed[column] = processed[column].fillna("").map(lambda value: clean_text(str(value)))
        return processed

    def _serialize_upload(self, upload: FileUpload) -> UploadResponse:
        return UploadResponse(
            id=upload.id,
            original_filename=upload.original_filename,
            stored_filename=upload.stored_filename,
            file_extension=upload.file_extension,
            mime_type=upload.mime_type,
            file_size=upload.file_size,
            status=upload.status,
            storage_path=upload.storage_path,
            processed_path=upload.processed_path,
            created_at=upload.created_at,
            updated_at=upload.updated_at,
        )

    def _count_processed_rows(self, processed_path: str | None) -> int | None:
        if not processed_path:
            return None
        try:
            frame = pd.read_csv(processed_path)
            return len(frame)
        except Exception:
            return None
