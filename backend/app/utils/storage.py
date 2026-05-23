from __future__ import annotations

import re
from pathlib import Path

from app.core.config import settings

SAFE_FILENAME_PATTERN = re.compile(r"[^A-Za-z0-9._-]+")


def project_root() -> Path:
    return Path(__file__).resolve().parents[3]


def ensure_directory(path: Path) -> Path:
    path.mkdir(parents=True, exist_ok=True)
    return path


def sanitize_filename(filename: str) -> str:
    stem = Path(filename).stem.strip() or "upload"
    suffix = Path(filename).suffix.lower()
    safe_stem = SAFE_FILENAME_PATTERN.sub("_", stem).strip("._") or "upload"
    return f"{safe_stem}{suffix}"


def uploads_dir() -> Path:
    return ensure_directory(project_root() / settings.upload_storage_dir)


def processed_dir() -> Path:
    return ensure_directory(project_root() / settings.processed_storage_dir)


def temp_dir() -> Path:
    return ensure_directory(project_root() / "storage" / "temp")
