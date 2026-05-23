from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel


class UploadResponse(BaseModel):
    id: int
    original_filename: str
    stored_filename: str
    file_extension: str
    mime_type: str
    file_size: int
    status: str
    storage_path: str
    processed_path: str | None
    created_at: datetime
    updated_at: datetime


class UploadListItem(BaseModel):
    id: int
    original_filename: str
    file_extension: str
    file_size: int
    status: str
    error_message: str | None
    created_at: datetime
    updated_at: datetime
    processed_rows: int | None = None


class ProcessedDatasetResponse(BaseModel):
    upload_id: int
    output_path: str
    rows: int
    columns: list[str]
    preview: list[dict[str, Any]]


class UploadBundleResponse(BaseModel):
    upload: UploadResponse
    processed: ProcessedDatasetResponse
