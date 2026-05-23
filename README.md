# SentinelML

SentinelML is a production-ready AI-powered Predictive Intelligence System built as a modular monorepo.

## Stack

- Frontend: React, TypeScript, TailwindCSS
- Backend: FastAPI
- Database: PostgreSQL
- ML: scikit-learn, pandas, NumPy
- Deployment: Docker-ready

## Repository Layout

```text
frontend/      React + TypeScript app
backend/       FastAPI application and persistence layer
ml_engine/     ML pipelines, training, inference, and feature utilities
automation/    Operational scripts and task helpers
database/      SQL bootstrap scripts and migration assets
docs/          Architecture and setup documentation
```

## Quick Start

1. Copy the environment file:

```bash
cp .env.example .env
```

2. Start PostgreSQL and the services with Docker:

```bash
docker compose up --build
```

3. Run the backend locally:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r ../requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

4. Run the frontend locally:

```bash
cd frontend
npm install
npm run dev
```

## API

- Health check: `GET /api/v1/health`
- Prediction endpoint: `POST /api/v1/predictions`

## Docker

The repo includes service-ready Dockerfiles for the backend and frontend plus a `docker-compose.yml` for local orchestration with PostgreSQL.

## Docs

See `docs/setup.md` and `docs/architecture.md` for implementation details and deployment notes.
