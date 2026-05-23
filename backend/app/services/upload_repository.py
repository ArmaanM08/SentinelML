from __future__ import annotations

from sqlalchemy.orm import Session

from app.models.upload import FileUpload, UploadLog


class UploadRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_upload(self, upload: FileUpload) -> FileUpload:
        self.db.add(upload)
        self.db.commit()
        self.db.refresh(upload)
        return upload

    def update_upload(self, upload: FileUpload) -> FileUpload:
        self.db.add(upload)
        self.db.commit()
        self.db.refresh(upload)
        return upload

    def list_uploads(self, limit: int = 50) -> list[FileUpload]:
        return self.db.query(FileUpload).order_by(FileUpload.created_at.desc()).limit(limit).all()

    def get_upload(self, upload_id: int) -> FileUpload | None:
        return self.db.get(FileUpload, upload_id)

    def delete_upload(self, upload: FileUpload) -> None:
        self.db.delete(upload)
        self.db.commit()

    def delete_all_uploads(self) -> int:
        # Deletes all file upload records. Returns number deleted.
        deleted = self.db.query(FileUpload).delete(synchronize_session=False)
        self.db.commit()
        return deleted

    def add_log(self, upload_id: int, level: str, message: str) -> UploadLog:
        log = UploadLog(upload_id=upload_id, level=level, message=message)
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log
