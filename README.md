## LaunchPad Marketing — Agentic Email & SMS MVP (2026)

Modern, agentic-first marketing campaign MVP.

### Stack
- Backend: Python + FastAPI (port **8000**)
- LLM: Ollama at `http://localhost:11434` (default model **llama3**, fallback **mistral**)
- DB: SQLite (zero-setup) at `backend/app.db`
- Frontend: React + Tailwind CSS (Vite) (port **3000**)

---

## Run

```bash
cd /Users/vamadha/launchpad-marketing-mvp
bash setup.sh
```

Open:
- Frontend: http://localhost:3000
- Backend health: http://localhost:8000/api/health
- Mailpit UI: http://localhost:8025 (after Mailpit is started, see below)

---

## Default values (and why)

- Company name: **LaunchPad Marketing** (per spec)
- Default sender: **noreply@launchpadmarketing.ai** (per spec; not used for real sending in MVP)
- Timezone: **UTC** (simplifies scheduling and storage)
- CORS: **allow all origins** (MVP friction-free dev)
- Auth: **none** (MVP)
- Ollama timeout: **60 seconds** (prevents UI hangs)
- If Ollama is unreachable: return a **hardcoded mock campaign plan** so the UI always works.

Node/Vite note:
- `setup.sh` forces Node from `~/.nvm/versions/node/v22.12.0/bin` to avoid older system Node issues.

---

## Agentic campaign flow (ASCII)

```
User goal (plain English)
        |
        v
POST /api/agent/plan-campaign
        |
        |-- calls Ollama (/api/chat, format=json)
        |-- chooses segment
        |-- writes subject + email body + SMS
        |-- suggests send time
        v
Structured plan JSON + activity log lines
        |
        v
User approves -> POST /api/campaigns (creates Draft)
        |
        v
User "Send Now" -> POST /api/campaigns/{id}/send
        |
        |-- status -> Sent
        |-- generate realistic mock analytics
        v
Analytics page shows stats (Recharts)
```

---

## MVP features implemented

### Contact Management
- SQLite `contacts` table: `id, name, email, phone, tags, created_at`
- Seeded with **20** realistic fake contacts across:
  - `ecommerce`
  - `saas`
  - `local_business`
- CRUD API: `/api/contacts`

### Campaign Builder (Agentic Core)
- Agent planning endpoint: `/api/agent/plan-campaign`
- Campaigns endpoint: `/api/campaigns`
  - create draft from goal
  - regenerate
  - send now (mock)
  - schedule (stored, no background worker in MVP)

### Dashboard UI
- Sidebar navigation: Campaigns | Contacts | Analytics
- New Campaign flow:
  1. goal → Generate Preview
  2. approve → create Draft
  3. edit/save, regenerate
  4. Send Now (mock)

### Analytics
- Generated on send; stored in `campaign_analytics`
- Displayed with Recharts

### Agent Activity Log
- Stored in `agent_activity_log`
- UI polls `/api/agent/activity`

---

## API quick reference

- GET ` /api/contacts`
- POST ` /api/contacts`
- PUT ` /api/contacts/{id}`
- DELETE ` /api/contacts/{id}`

- GET ` /api/campaigns`
- POST ` /api/campaigns`  (create from goal)
- POST ` /api/campaigns/{id}/regenerate`
- POST ` /api/campaigns/{id}/send`
- POST ` /api/campaigns/{id}/schedule`
- GET ` /api/campaigns/analytics/all`

- POST ` /api/agent/plan-campaign`
- GET  ` /api/agent/activity`

---

## Known limitations (MVP)

- Emails are routed only to the local Mailpit SMTP sink (no production ESP).
- No background worker/cron for scheduled sends.
- Tags are stored as a comma-separated string (simple MVP tradeoff).
- No auth/tenant isolation.

### Rich text editor limitations
- Email body is stored as **HTML** and rendered in the UI using `dangerouslySetInnerHTML` (MVP). In production, sanitize HTML.
- Image upload is implemented as **base64** embedding (via FileReader). Works for demos but can bloat the DB; production should upload to object storage and reference URLs.

## Next steps

- Add auth + multi-tenant workspaces.
- Replace tag string with normalized join table.
- Add a scheduler worker (RQ/Celery) to execute scheduled campaigns.
- Add A/B testing and iterative optimization loops.
- Add real ESP/SMS providers (SendGrid/Postmark + Twilio).

## Local email testing with Mailpit

The `Send Now (Mock)` action now pushes real emails through an SMTP server so you can preview them end-to-end without hitting a production ESP. The project defaults to [Mailpit](https://github.com/axllent/mailpit), which runs a lightweight local SMTP server plus a web UI.

### Start Mailpit

```bash
# Option 1: Homebrew (macOS)
brew install mailpit
mailpit --listen 0.0.0.0:1025 --ui 0.0.0.0:8025

# Option 2: Docker
docker run --rm -p 1025:1025 -p 8025:8025 axllent/mailpit
```

With Mailpit running, any “Send Now (Mock)” operation will SMTP the HTML email to matching contacts (based on the chosen segment) and the messages will appear instantly in the Mailpit UI at [http://localhost:8025](http://localhost:8025).

### SMTP configuration

Environment variables (optional) let you point at a different SMTP server:

| Variable | Default | Description |
|----------|---------|-------------|
| `LP_SMTP_HOST` | `127.0.0.1` | SMTP server hostname/IP |
| `LP_SMTP_PORT` | `1025` | SMTP port |
| `LP_SMTP_USERNAME` | _(blank)_ | Username for authenticated SMTP |
| `LP_SMTP_PASSWORD` | _(blank)_ | Password for authenticated SMTP |
| `LP_SMTP_USE_TLS` | `False` | Set to `True` to `STARTTLS` |
| `LP_MAIL_FROM_ADDRESS` | `noreply@launchpadmarketing.ai` | From address used for emails |
| `LP_MAIL_FROM_NAME` | `LaunchPad Marketing` | Friendly “From” name |

Adjust these in your shell or `.env` before running the backend to target a different SMTP/Mailpit instance.
