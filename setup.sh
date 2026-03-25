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

echo "==> Agentic Marketing Campaigner setup"

require_env() {
  local key="$1"
  if [[ -z "${!key:-}" ]]; then
    echo "ERROR: $key is required"
    return 1
  fi
}

default_env() {
  local key="$1"; shift
  local val="$1"; shift
  if [[ -z "${!key:-}" ]]; then
    export "$key=$val"
  fi
}

maybe_load_dotenv() {
  # Minimal .env loader (key=value lines, ignores comments)
  local env_file="$ROOT_DIR/.env"
  if [[ -f "$env_file" ]]; then
    echo "==> Loading $env_file"
    set -a
    # shellcheck disable=SC1090
    source "$env_file"
    set +a
  fi
}

maybe_load_dotenv

# Defaults for local dev
default_env FRONTEND_ORIGIN "http://localhost:3000"

if [[ -z "${SESSION_SECRET:-}" ]]; then
  if command -v python3 >/dev/null 2>&1; then
    export SESSION_SECRET="$(python3 -c 'import secrets; print(secrets.token_urlsafe(48))')"
  else
    export SESSION_SECRET="dev-session-secret-change-me"
  fi
  echo "==> Generated SESSION_SECRET for this run"
fi

default_env ADMIN_EMAIL "admin@local"
default_env ADMIN_PASSWORD "change-me"

echo "==> Validating required environment"
require_env DATABASE_URL
require_env ADMIN_EMAIL
require_env ADMIN_PASSWORD
require_env SESSION_SECRET
require_env FRONTEND_ORIGIN

pip_install() {
  local args=("$@")
  local pip_args=()

  # Corporate proxy / custom index support.
  # Usage examples:
  #   PIP_INDEX_URL=https://my-artifactory/api/pypi/pypi/simple
  #   PIP_EXTRA_INDEX_URL=https://pypi.org/simple
  if [[ -n "${PIP_INDEX_URL:-}" ]]; then
    pip_args+=("--index-url" "$PIP_INDEX_URL")
  fi
  if [[ -n "${PIP_EXTRA_INDEX_URL:-}" ]]; then
    pip_args+=("--extra-index-url" "$PIP_EXTRA_INDEX_URL")
  fi

  # Custom CA bundle (recommended for MITM proxies).
  # Point this at your corporate root CA bundle (PEM).
  if [[ -n "${PIP_CERT:-}" ]]; then
    pip_args+=("--cert" "$PIP_CERT")
  fi

  # Last-resort escape hatch (NOT default).
  # If you must bypass cert verification behind a proxy, set:
  #   LP_PIP_INSECURE=1
  # and optionally:
  #   PIP_TRUSTED_HOST=pypi.org,files.pythonhosted.org
  if [[ "${LP_PIP_INSECURE:-0}" == "1" ]]; then
    IFS="," read -r -a trusted_hosts <<< "${PIP_TRUSTED_HOST:-pypi.org,files.pythonhosted.org}"
    for h in "${trusted_hosts[@]}"; do
      h="$(echo "$h" | xargs)"
      [[ -n "$h" ]] && pip_args+=("--trusted-host" "$h")
    done
  fi

  "$VENV_DIR/bin/pip" install "${pip_args[@]}" "${args[@]}"
}

pip_help_ssl() {
  cat <<'EOF'

!! pip failed due to SSL/certificate verification.

Common fix for corporate proxy / MITM TLS:
  1) Use your corporate PyPI mirror:
       export PIP_INDEX_URL="https://<your-mirror>/simple"
       export PIP_EXTRA_INDEX_URL="https://pypi.org/simple"   # optional

  2) OR point pip at your corporate root CA bundle:
       export PIP_CERT="/path/to/corp-root-ca.pem"

Last resort (dev only; disables host verification for specified hosts):
       export LP_PIP_INSECURE=1
       export PIP_TRUSTED_HOST="pypi.org,files.pythonhosted.org"

Then re-run:
       bash setup.sh
EOF
}

echo "==> Backend: creating venv"
"$PYTHON_BIN" -m venv "$VENV_DIR"

echo "==> Backend: installing dependencies"
set +e
pip_install --upgrade pip
PIP_RC=$?
if [[ $PIP_RC -ne 0 ]]; then
  pip_help_ssl
  exit $PIP_RC
fi

pip_install -r "$BACKEND_DIR/requirements.txt"
PIP_RC=$?
set -e
if [[ $PIP_RC -ne 0 ]]; then
  pip_help_ssl
  exit $PIP_RC
fi

echo "==> Backend: initializing + seeding database"

echo "==> Backend: running migrations (Postgres-first)"
(cd "$BACKEND_DIR" && source "$VENV_DIR/bin/activate" && alembic upgrade head)

echo "==> Backend: optional Postgres seed (set DEMO_SEED=1)"
(cd "$BACKEND_DIR" && source "$VENV_DIR/bin/activate" && python -c "from seed_postgres import should_seed_from_env, seed_if_empty; print('seeded' if (seed_if_empty() if should_seed_from_env() else False) else 'skipped')")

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

BACKEND_CMD="cd '$BACKEND_DIR' && source '.venv/bin/activate' && export DATABASE_URL=\"$DATABASE_URL\" ADMIN_EMAIL=\"$ADMIN_EMAIL\" ADMIN_PASSWORD=\"$ADMIN_PASSWORD\" SESSION_SECRET=\"$SESSION_SECRET\" FRONTEND_ORIGIN=\"$FRONTEND_ORIGIN\" && uvicorn main:app --reload --host 0.0.0.0 --port 8000"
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
