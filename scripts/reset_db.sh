#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ROOT_DIR/.env"
  set +a
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "ERROR: DATABASE_URL is required"
  exit 1
fi

echo "WARNING: This will DROP ALL DATA in the database pointed to by DATABASE_URL."
echo "DATABASE_URL=$DATABASE_URL"
echo
echo "To confirm, type: RESET DATABASE"
read -r CONFIRM
if [[ "$CONFIRM" != "RESET DATABASE" ]]; then
  echo "Aborted."
  exit 1
fi

echo "==> Resetting schema via Alembic (downgrade base + upgrade head)"
cd "$BACKEND_DIR"

if [[ ! -d ".venv" ]]; then
  echo "ERROR: backend/.venv not found. Run setup.sh first."
  exit 1
fi

source ".venv/bin/activate"

# Best-effort downgrade: if base isn't reachable (diverged), fall back to stamping.
set +e
alembic downgrade base
DOWN_RC=$?
set -e
if [[ $DOWN_RC -ne 0 ]]; then
  echo "WARN: alembic downgrade base failed (rc=$DOWN_RC). Attempting hard reset via stamp base."
  alembic stamp base
fi

alembic upgrade head

if [[ "${DEMO_SEED:-0}" == "1" ]]; then
  echo "==> Seeding Postgres demo data (runs only when empty)"
  python -c "from seed_postgres import seed_if_empty; print('seeded' if seed_if_empty() else 'skipped')"
fi

echo "OK"
