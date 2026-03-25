#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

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

FILE=${1:-}
if [[ -z "$FILE" || ! -f "$FILE" ]]; then
  echo "Usage: $0 /path/to/backup.dump"
  exit 1
fi

echo "WARNING: this will restore into DATABASE_URL and may overwrite data."
echo "DATABASE_URL=$DATABASE_URL"
read -r -p "Type RESTORE to continue: " CONFIRM
if [[ "$CONFIRM" != "RESTORE" ]]; then
  echo "Aborted."
  exit 1
fi

echo "Restoring from: $FILE"
pg_restore --clean --if-exists --no-owner --no-privileges -d "$DATABASE_URL" "$FILE"
echo "OK"
