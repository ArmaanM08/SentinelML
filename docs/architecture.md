# Architecture

SentinelML follows a modular monorepo layout with clear boundaries between UI, API, persistence, and machine learning concerns.

## Layers

- `frontend/`: React + TypeScript UI built with Vite and TailwindCSS.
- `backend/`: FastAPI application exposing API routes, configuration, and PostgreSQL session management.
- `ml_engine/`: Reusable ML package for preprocessing, training, and inference.
- `database/`: SQL bootstrap and migration scripts.
- `automation/`: Utility scripts for local operations.

## Data Flow

1. The frontend calls the FastAPI health and prediction endpoints.
2. The backend validates payloads, reads environment-driven configuration, and persists prediction requests.
3. The ML engine package provides reusable training and inference components for offline and online workflows.
4. PostgreSQL stores prediction history and can be extended with additional domain tables.

## Production Notes

- Use Alembic for schema evolution as the data model expands.
- Replace the starter prediction heuristic with a trained model artifact in the ML engine.
- Add authentication, tracing, and metrics before exposing the system externally.
