# Upload Pipeline

## Supported Formats

- CSV
- Excel (`.xlsx`, `.xls`)
- PDF
- TXT

## API Examples

### Upload a file

```bash
curl -X POST http://localhost:8000/api/v1/uploads \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@./sample.csv"
```

### List uploads

```bash
curl http://localhost:8000/api/v1/uploads \
  -H "Authorization: Bearer $TOKEN"
```

### Fetch one upload record

```bash
curl http://localhost:8000/api/v1/uploads/1 \
  -H "Authorization: Bearer $TOKEN"
```

## Storage Layout

- `storage/uploads/` stores raw uploaded files
- `storage/processed/` stores processed datasets
- `storage/temp/` is reserved for transient file handling if needed later

## Processing Behavior

- Files are streamed to disk and size-limited before parsing.
- PDF pages are extracted to text rows.
- CSV and Excel files are normalized with Pandas.
- TXT files are cleaned into a single-row document record.
- Processed datasets are saved as CSV for portability.
