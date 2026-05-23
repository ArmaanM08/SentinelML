# Database

This folder contains PostgreSQL bootstrap and migration assets for SentinelML.

- `init.sql` runs automatically when the container starts for a fresh database volume.
- `migrations/` stores versioned SQL migration files.
- `seed.sql` can be used for sample data loading during local development.
