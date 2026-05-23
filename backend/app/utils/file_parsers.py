from __future__ import annotations

from pathlib import Path

import pandas as pd
from pypdf import PdfReader

from app.utils.text_processing import clean_text, is_non_empty


def extract_pdf_pages(file_path: Path) -> pd.DataFrame:
    reader = PdfReader(str(file_path))
    rows: list[dict[str, object]] = []
    for index, page in enumerate(reader.pages, start=1):
        extracted_text = page.extract_text() or ""
        cleaned_text = clean_text(extracted_text)
        rows.append(
            {
                "page_number": index,
                "source_file": file_path.name,
                "raw_text": extracted_text,
                "clean_text": cleaned_text,
            }
        )
    return pd.DataFrame(rows)


def read_txt_file(file_path: Path) -> pd.DataFrame:
    text = file_path.read_text(encoding="utf-8", errors="ignore")
    return pd.DataFrame(
        [
            {
                "line_number": 1,
                "source_file": file_path.name,
                "raw_text": text,
                "clean_text": clean_text(text),
            }
        ]
    )


def read_tabular_file(file_path: Path) -> pd.DataFrame:
    suffix = file_path.suffix.lower()
    if suffix == ".csv":
        frame = pd.read_csv(file_path)
    else:
        frame = pd.read_excel(file_path)

    frame = frame.copy()
    frame.insert(0, "source_file", file_path.name)
    frame["text_blob"] = frame.astype(str).agg(" ".join, axis=1).map(clean_text)
    return frame


def standardize_dataframe(frame: pd.DataFrame, source_name: str) -> pd.DataFrame:
    normalized = frame.copy()
    normalized = normalized.fillna("")
    if "source_file" not in normalized.columns:
        normalized.insert(0, "source_file", source_name)
    text_columns = [column for column in normalized.columns if normalized[column].dtype == object]
    for column in text_columns:
        normalized[column] = normalized[column].astype(str).map(lambda value: clean_text(value) if is_non_empty(value) else "")
    normalized["text_blob"] = normalized.astype(str).agg(" ".join, axis=1).map(clean_text)
    return normalized
