#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

cp -n "$ROOT_DIR/.env.example" "$ROOT_DIR/.env" 2>/dev/null || true

echo "SentinelML bootstrap complete."
echo "Next steps:"
echo "1. Install backend dependencies with: pip install -r requirements.txt"
echo "2. Install frontend dependencies with: cd frontend && npm install"
echo "3. Start the stack with: docker compose up --build"
