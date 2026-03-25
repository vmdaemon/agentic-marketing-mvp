#!/usr/bin/env bash
set -eo pipefail

# Backend smoke test for Agentic Marketing Campaigner
#
# Usage:
#   BASE=http://127.0.0.1:8000 ./scripts/backend_smoke.sh
#
# Defaults:
#   BASE=http://127.0.0.1:8000

BASE=${BASE:-http://127.0.0.1:8000}
TMP_BODY=${TMP_BODY:-/tmp/backend_smoke_body.json}

status() {
  local method=$1; shift
  local path=$1; shift
  local data=${1:-}

  local -a cookie_header
  local -a csrf_header
  cookie_header=()
  csrf_header=()
  if [[ -n "${AUTH_COOKIE:-}" ]]; then
    cookie_header=( -H "Cookie: ${AUTH_COOKIE}" )
  fi
  if [[ -n "${CSRF_TOKEN:-}" ]]; then
    csrf_header=( -H "X-CSRF-Token: ${CSRF_TOKEN}" )
  fi

  if [[ -n "$data" ]]; then
    curl -sS -o "$TMP_BODY" -w "%{http_code}" -X "$method" "$BASE$path" \
      -H 'Content-Type: application/json' \
      "${cookie_header[@]}" "${csrf_header[@]}" \
      -d "$data"
  else
    curl -sS -o "$TMP_BODY" -w "%{http_code}" -X "$method" "$BASE$path" \
      "${cookie_header[@]}" "${csrf_header[@]}"
  fi
}

showfail() {
  echo "Response body (first 800 bytes):"
  head -c 800 "$TMP_BODY" || true
  echo
}

check() {
  local method=$1; shift
  local path=$1; shift
  local data=${1:-}

  local code
  code=$(status "$method" "$path" "$data")
  echo "$method $path -> $code"

  if [[ "$code" -ge 400 ]]; then
    showfail
    return 1
  fi
}

json_field() {
  local key=$1
  python - <<PY
import json
with open('$TMP_BODY','r') as f:
  data=json.load(f)
print(data.get('$key'))
PY
}

echo "== Backend smoke test =="
echo "BASE=$BASE"

# Health
check GET /api/health

# Login (cookie auth)
EMAIL=${ADMIN_EMAIL:-admin@local}
PASS=${ADMIN_PASSWORD:-change-me}

COOKIE_JAR=$(mktemp)
curl -sS -c "$COOKIE_JAR" -o "$TMP_BODY" -w "%{http_code}" \
  -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" >/tmp/backend_smoke_code
code=$(cat /tmp/backend_smoke_code)
echo "POST /api/auth/login -> $code"
if [[ "$code" -ge 400 ]]; then
  showfail
  exit 1
fi

AUTH_COOKIE=$(awk '/\tlp_session\t/ {print $6"="$7}' "$COOKIE_JAR" | tail -n 1)
CSRF_TOKEN=$(awk '/\tlp_csrf\t/ {print $7}' "$COOKIE_JAR" | tail -n 1)

if [[ -z "$AUTH_COOKIE" || -z "$CSRF_TOKEN" ]]; then
  echo "Failed to extract auth cookies"
  cat "$COOKIE_JAR" || true
  exit 1
fi

# Used by backend CSRF middleware and for authenticated requests
export AUTH_COOKIE
export CSRF_TOKEN

# Contacts CRUD
check GET /api/contacts

EMAIL="smoke_test_$(date +%s)@example.com"
CONTACT_JSON=$(cat <<JSON
{"name":"Smoke Test","email":"$EMAIL","phone":"+15555550123","tags":["champions"],"company":"SmokeCo","industry":"general"}
JSON
)
check POST /api/contacts "$CONTACT_JSON"
CID=$(json_field id)
echo "created contact id=$CID"

check GET "/api/contacts/$CID"
check PUT "/api/contacts/$CID" '{"tags":["champions","engaged"]}'

# Agent
check POST /api/agent/plan-campaign '{"goal":"Smoke test goal that is long enough to generate a plan"}'
check GET /api/agent/activity

# Campaigns
check GET /api/campaigns
check POST /api/campaigns '{"goal":"Smoke test goal that is long enough to generate a plan","action":"draft"}'
CAMP_ID=$(json_field id)
echo "created campaign id=$CAMP_ID"

check GET "/api/campaigns/$CAMP_ID"
check PUT "/api/campaigns/$CAMP_ID" '{"segment":"engaged"}'

# Audience endpoints
check GET "/api/campaigns/$CAMP_ID/audience"
check POST "/api/campaigns/$CAMP_ID/audience/include" "{\"contact_id\": $CID}"
check POST "/api/campaigns/$CAMP_ID/audience/exclude" "{\"contact_id\": $CID}"
check POST "/api/campaigns/$CAMP_ID/audience/clear" '{}'

# Regenerate + schedule + send
check POST "/api/campaigns/$CAMP_ID/regenerate" '{}'

# schedule endpoint expects datetime parameter
code=$(curl -sS -o "$TMP_BODY" -w "%{http_code}" -X POST \
  -H "Cookie: $AUTH_COOKIE" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  "$BASE/api/campaigns/$CAMP_ID/schedule?scheduled_at=2026-03-24T00:00:00Z")
echo "POST /api/campaigns/$CAMP_ID/schedule -> $code"
if [[ "$code" -ge 400 ]]; then
  showfail
  exit 1
fi

check POST "/api/campaigns/$CAMP_ID/send?send_email=false&send_sms=false" '{}'

# Analytics
check GET "/api/campaigns/$CAMP_ID/analytics"
check GET /api/campaigns/analytics/all

# SMS logs + Twilio webhook endpoints
check GET /api/sms/logs
check POST /api/sms/twilio/inbound '{}'
check POST /api/sms/twilio/status '{}'

# Cleanup
check DELETE "/api/contacts/$CID"

echo "SMOKE OK"
