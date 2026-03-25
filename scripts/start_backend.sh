#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"

echo "==> Starting backend"

# Prefer repo-root .env, fallback to backend/.env
if [[ -f "$ROOT_DIR/.env" ]]; then
  echo "==> Loading $ROOT_DIR/.env"
  set -a
  # shellcheck disable=SC1090
  source "$ROOT_DIR/.env"
  set +a
elif [[ -f "$BACKEND_DIR/.env" ]]; then
  echo "==> Loading $BACKEND_DIR/.env"
  set -a
  # shellcheck disable=SC1090
  source "$BACKEND_DIR/.env"
  set +a
else
  echo "WARN: no .env found at repo root or backend/.env"
fi

# Minimal sanity checks
echo "SESSION_SECRET=${SESSION_SECRET:-}"
echo "ADMIN_EMAIL=${ADMIN_EMAIL:-}"
echo "DATABASE_URL=${DATABASE_URL:-}"

cd "$BACKEND_DIR"

HOST=${HOST:-127.0.0.1}
PORT=${PORT:-8000}

exec uvicorn main:app --reload --host "$HOST" --port "$PORT"
