# Setup

## Local Development

1. Copy the environment template:

```bash
cp .env.example .env
```

2. Start PostgreSQL, backend, and frontend with Docker:

```bash
docker compose up --build
```

3. Or run services individually:

```bash
pip install -r requirements.txt
cd backend && uvicorn app.main:app --reload
cd frontend && npm install && npm run dev
```

## Environment Variables

- `DATABASE_URL` configures the PostgreSQL connection.
- `BACKEND_CORS_ORIGINS` controls allowed frontend origins.
- `VITE_API_BASE_URL` points the frontend to the FastAPI API.
- `UPLOAD_STORAGE_DIR` and `PROCESSED_STORAGE_DIR` control upload artifact storage.
- `UPLOAD_MAX_BYTES` caps file size for safe streaming uploads.
