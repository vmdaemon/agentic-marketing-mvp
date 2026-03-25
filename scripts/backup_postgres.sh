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

OUT_DIR=${OUT_DIR:-"$ROOT_DIR/backups"}
mkdir -p "$OUT_DIR"

TS=$(date +"%Y%m%d_%H%M%S")
OUT_FILE="$OUT_DIR/agentic_marketing_${TS}.dump"

echo "Writing backup to: $OUT_FILE"
pg_dump "$DATABASE_URL" -Fc -f "$OUT_FILE"
echo "OK"
