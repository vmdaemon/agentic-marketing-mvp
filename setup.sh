#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

PYTHON_BIN="${PYTHON_BIN:-python3}"
VENV_DIR="$BACKEND_DIR/.venv"
MAILPIT_BIN="${MAILPIT_BIN:-$(command -v mailpit || true)}"
MAILPIT_LOG="$ROOT_DIR/mailpit.log"
MAILPIT_SMTP_PORT=${MAILPIT_SMTP_PORT:-1025}
MAILPIT_UI_PORT=${MAILPIT_UI_PORT:-8025}

echo "==> LaunchPad Marketing MVP setup"

echo "==> Backend: creating venv"
"$PYTHON_BIN" -m venv "$VENV_DIR"

echo "==> Backend: installing dependencies"
"$VENV_DIR/bin/pip" install --upgrade pip
"$VENV_DIR/bin/pip" install -r "$BACKEND_DIR/requirements.txt"

echo "==> Backend: initializing + seeding database"
(cd "$BACKEND_DIR" && "$VENV_DIR/bin/python" -c "from database import init_db; init_db()")

if [[ -n "$MAILPIT_BIN" ]]; then
  echo "==> Mailpit: starting SMTP UI on http://127.0.0.1:$MAILPIT_UI_PORT"
  "$MAILPIT_BIN" -s "127.0.0.1:$MAILPIT_SMTP_PORT" -l "127.0.0.1:$MAILPIT_UI_PORT" > "$MAILPIT_LOG" 2>&1 &
  MAILPIT_PID=$!
else
  echo "==> Mailpit: binary not found. Skipping auto-start. Install via 'brew install mailpit' or set MAILPIT_BIN."
  MAILPIT_PID=
fi

echo "==> Frontend: ensuring Vite React app exists"
if [ ! -f "$FRONTEND_DIR/package.json" ]; then
  echo "Frontend not initialized yet. Initializing with Vite (React)..."
  (cd "$ROOT_DIR" && npm create vite@latest frontend -- --template react)
fi

echo "==> Frontend: installing dependencies"
(cd "$FRONTEND_DIR" && npm install)

echo "==> Starting backend (:8000) and frontend (:3000)"
echo "Press Ctrl+C to stop both."

BACKEND_CMD="cd '$BACKEND_DIR' && source '.venv/bin/activate' && uvicorn main:app --reload --host 0.0.0.0 --port 8000"
FRONTEND_CMD="cd '$FRONTEND_DIR' && export PATH=\"$HOME/.nvm/versions/node/v22.12.0/bin:$PATH\" && node -v && npm run dev -- --host 0.0.0.0 --port 3000"

if command -v concurrently >/dev/null 2>&1; then
  (cd "$ROOT_DIR" && concurrently -k -n backend,frontend "$BACKEND_CMD" "$FRONTEND_CMD")
else
  echo "'concurrently' not found globally; using background jobs."
  bash -lc "$BACKEND_CMD" &
  BACK_PID=$!
  bash -lc "$FRONTEND_CMD" &
  FRONT_PID=$!
  trap 'kill $BACK_PID $FRONT_PID ${MAILPIT_PID:-} 2>/dev/null || true' INT TERM
  # Wait for both; propagate failure if either exits non-zero.
  wait $BACK_PID
  BACK_RC=$?
  wait $FRONT_PID
  FRONT_RC=$?
  if [[ -n "$MAILPIT_PID" ]]; then
    kill "$MAILPIT_PID" 2>/dev/null || true
  fi
  exit $((BACK_RC != 0 ? BACK_RC : FRONT_RC))
fi
