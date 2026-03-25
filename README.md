## Agentic Marketing Campaigner — Agentic Email & SMS for SMB (2026)

An enterprise-grade marketing operations sandbox: agent-assisted campaign generation, behavior-based segmentation, rich campaign templates, and realistic analytics — all seeded so the product demos like a live production instance.

### Tech stack
- **Backend:** Python + FastAPI (port `8000`)
- **LLM:** Ollama at `http://localhost:11434` (default model `llama3`, fallback `mistral`)
- **Database:** PostgreSQL (via `DATABASE_URL`)
- **Frontend:** React + Tailwind (Vite dev server on port `3000`)
- **Email sink:** Mailpit (SMTP `:1025`, UI `:8025`)
- **SMS:** 3-tier provider (Textbelt / Twilio / Mock)

---

## Quick start

```bash
cd /Users/vamadha/agentic-marketing-mvp

# 1) Start Postgres and create a DB (example for local brew install)
createdb agentic_marketing || true

 # 2) Point the backend to Postgres
 export DATABASE_URL="postgresql+psycopg://localhost:5432/agentic_marketing"

 # 2b) Set auth bootstrap credentials (required)
 export ADMIN_EMAIL="admin@local"
 export ADMIN_PASSWORD="change-me"
 export SESSION_SECRET="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')"

 # 2c) Allow the frontend origin for CORS (required for cookie auth)
 export FRONTEND_ORIGIN="http://localhost:3000"

 # Optional: seed demo content into Postgres (runs only if DB is empty)
 export DEMO_SEED=1

# 3) Run migrations
cd backend
source .venv/bin/activate
alembic upgrade head

# 4) (Optional) migrate existing demo data from SQLite -> Postgres
python migrate_sqlite_to_postgres.py

# 5) Start backend and frontend
uvicorn main:app --reload --port 8000
cd ../frontend && npm run dev
```

`setup.sh` is intended for local convenience, and database setup is Postgres-first.

Notes:
- `setup.sh` will load a local `.env` file if present.
- `setup.sh` requires `DATABASE_URL` and will run `alembic upgrade head` automatically.
- Admin auth is required; `setup.sh` will default `ADMIN_EMAIL=admin@local` and `ADMIN_PASSWORD=change-me` if not provided.

Manual URLs to bookmark:
- Frontend UI — http://localhost:3000
- Backend health — http://localhost:8000/api/health
- Mailpit inbox — http://localhost:8025 (auto-started by `setup.sh` when available)

---

## Production-grade seed dataset

Seed data should not be destructive by default. For Postgres, use migrations + explicit seeding/migration scripts.

## Backups (Postgres)

From repo root:

```bash
./scripts/backup_postgres.sh
```

Backups are written to `./backups` by default. Restore:

```bash
./scripts/restore_postgres.sh ./backups/<file>.dump
```

Both scripts read `DATABASE_URL` (and will load `./.env` if present).

## Reset database (DANGEROUS)

This drops all data and recreates the schema using Alembic.

```bash
./scripts/reset_db.sh
```

Optional demo seed after reset:

```bash
DEMO_SEED=1 ./scripts/reset_db.sh
```

## Audit log

Security-relevant actions are recorded in Postgres table `audit_log`.
To inspect locally:

```sql
SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 50;
```

- Migrations: `alembic upgrade head`
- One-time SQLite -> Postgres migration: `python backend/migrate_sqlite_to_postgres.py`
- Optional demo seeding hook: set `DEMO_SEED=1` (append-only, only when tables are empty)

What ships out of the box:

| Asset | Volume | Notes |
| --- | --- | --- |
| Contacts | **160** | 7 industries, full behavior history, US-format phone numbers |
| Campaigns | **14** | 2 per industry (1 Sent, 1 Draft) with unique names |
| Analytics | **7** | Each Sent campaign has 24-hour open histograms + mock KPIs |
| Engagement events | per recipient | Sending (mock) campaigns appends events + recalculates scores |

### Contact coverage
- Hotels & Hospitality — 25 contacts (`tags: hotel_guest`)
- Banking & Financial Services — 25 contacts (`bank_customer`)
- Retail — 25 contacts (`retail_customer`)
- Utilities — 20 contacts (`utility_customer`)
- Manufacturing & Construction — 20 contacts (`manufacturing_client`)
- Restaurants & F&B — 25 contacts (`restaurant_guest`)
- Tutoring & Education — 20 contacts (`education_student`)

Recent timestamps span the last 18 months so graphs, filters, and segment logic feel authentic.

---

## Behavior-based segmentation engine

Contacts now carry real engagement metadata:

| Column | Purpose |
| --- | --- |
| `last_opened_at`, `last_clicked_at` | ISO timestamps sourced from engagement events |
| `total_campaigns_received` | Count of simulated sends used for scoring |
| `engagement_score` | Auto-computed on every event (1.0 opened last 3, 0.5 opened 1 of last 5, 0.0 inactive 90+ days) |
| `industry`, `company` | Powers industry filters + B2B personalization |

Dynamic segment tags are appended automatically (`champions`, `engaged`, `at_risk`, `lost`, `new`). The helper in `backend/segmentation.py` keeps tags up to date and also returns a **segment breakdown** (`name`, `contact_count`, `avg_engagement`, `recommended_send_time`). The Campaign Builder renders this breakdown in a “Segment Insights” card and the agent prompt references it to justify segment selection and the suggested send window.

---

## Template library (frontend only)

Agentic Marketing Campaigner includes **26** Salesforce-level campaign blueprints across seven industries. Templates live entirely in the frontend so designers can iterate without touching the backend.

- Source file: `frontend/src/data/templates.js`
- Export: default array `templates` (no backend migrations required)
- Inline CSS only, `[PLACEHOLDER]` tokens mark personalization slots.

### Template schema

```js
{
  id: 'unique-id',
  industry: 'Hotels' | 'Banking' | 'Retail' | 'Utilities' | 'Manufacturing' | 'Restaurants' | 'Tutoring' | string,
  category: 'Lifecycle' /* any human-readable classification */,
  name: 'Pre-Arrival Excitement',
  description: 'One-line teaser shown in the gallery card.',
  tags: ['Win-back', 'Loyalty'],
  goal_text: 'Pre-populates the campaign goal textarea.',
  email_subject: 'Your stay at [Hotel Name] is almost here ✨',
  email_body: `<!DOCTYPE html>...` /* full HTML email with inline CSS */,
  sms_body: 'SMS variant (<=160 chars recommended, includes opt-out).',
  best_send_time: 'Thursday 4PM',
  recommended_segment: 'hotel_guest_upcoming',
  expected_open_rate: '58%',
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  channel: 'Email' | 'SMS' | 'Both'
}
```

### Add a new template
1. Drop a new object into `frontend/src/data/templates.js` following the schema above.
2. Provide meaningful `tags` so the gallery search bar surfaces it.
3. Keep placeholders in `[BRACKETS]` — the agent preserves them.
4. Run `npm run build` (optional) to verify the bundle.
5. Reload the Templates tab; the gallery automatically re-renders.

### How templates power the agent
- **Use Template →** activates the Campaign Builder, pre-filling goal, subject, email HTML, and SMS.
- **Generate Preview** sends the user’s goal *plus* the full template blueprint to the agent, alongside the latest segment breakdown so the model picks the best audience and explains its choice.
- The accepted plan inherits the template structure, then `Approve & Schedule` or `Send Now (Mock)` operate as normal.

---

## Campaign workspace flow

1. **Generate Preview** — calls the agent, streams activity into the log, shows the preview with segment insights.
2. **Approve & Schedule** — persists a campaign with status `Scheduled`; schedules default to the agent’s recommended window (or +2h fallback).
3. **Send Now (Mock)** — flips status to `Sent`, generates analytics, writes engagement events, and (if Mailpit is running) pushes the email to the local inbox.

Supporting actions:
- **Save as Draft** (link underneath buttons) — stores the current content as `Draft`.
- **Edit** toggles the rich editor; changes update the plan/campaign in place.
- **Regenerate Plan** asks the agent for a fresh concept while retaining campaign metadata.
- Campaign names are auto-generated (segment + key phrase + timestamp) so the campaign list has unique, human-readable rows.

---

## Contacts command center

The Contacts tab now mirrors an enterprise CRM experience:

- Industry badges reuse the Robinhood-inspired palette (black sidebar, neon accent).
- Segment badges surface the dynamic tags (`Champions`, `Engaged`, `At Risk`, `Lost`, `New`).
- Engagement score renders as a colored progress bar (green ≥0.7, amber 0.3–0.69, red <0.3) with total campaign counts.
- Filter bar: industry, segment, and engagement level.
- Right-hand summary: total contact count plus industry distribution with mini progress bars.
- “Add Contact” form captures name, email, optional company/phone, industry, and comma-separated tags. API auto-applies segmentation rules on insert.

---

## Analytics & Mailpit

- **Sent** campaigns in the seed data include realistic KPIs, a top-clicked link label, and synthesized `opens_by_hour` arrays (peaks 8–10 AM & 1–3 PM).
- `/api/campaigns/{id}/send` now logs each (mock) send to `contact_engagement_events`, immediately recomputing engagement scores and segment tags.
- Mailpit is auto-started by `setup.sh` when available (`MAILPIT_BIN` override supported). Logs land in `mailpit.log`. To tail it:

  ```bash
tail -f /Users/vamadha/agentic-marketing-mvp/mailpit.log
  ```

  Manual start alternative:

  ```bash
  mailpit -s 127.0.0.1:1025 -l 127.0.0.1:8025
  ```

---

## API reference

**Agent**
- `POST /api/agent/plan-campaign` → structured plan (`segment`, subject, HTML, SMS, recommended send time, reasoning, audience count, segment breakdown)
- `GET  /api/agent/activity?limit=50` → latest activity log lines

**Campaigns**
- `GET    /api/campaigns`
- `POST   /api/campaigns` *(body: `{ goal, action, plan_preview, name?, industry? }`)*
- `GET    /api/campaigns/{id}`
- `PUT    /api/campaigns/{id}`
- `POST   /api/campaigns/{id}/regenerate`
- `POST   /api/campaigns/{id}/send`
- `POST   /api/campaigns/{id}/schedule?scheduled_at=ISO8601`
- `GET    /api/campaigns/{id}/analytics`
- `GET    /api/campaigns/analytics/all`

**Contacts**
- `GET    /api/contacts`
- `POST   /api/contacts`
- `GET    /api/contacts/{id}`
- `PUT    /api/contacts/{id}`
- `DELETE /api/contacts/{id}`

---

## Defaults & configuration

- **Company name:** `Agentic Marketing Campaigner`
- **Default sender:** `noreply@agenticmarketingcampaigner.ai` (mock only)
- **Timezone:** UTC (consistent scheduling)
- **CORS/Auth:** open (demo-friendly defaults)
- **SMS providers:**
  - Tier 1: Textbelt (free key `textbelt`, 1 real SMS/day)
  - Tier 2: Twilio (configure credentials)
  - Tier 3: Mock (always works; logs to DB)
- **Ollama timeout:** `OLLAMA_TIMEOUT_SECONDS` (default **180**)
- **Fallback plan:** if Ollama is unreachable, the agent returns a deterministic mock plan so the UI never stalls.

Node/Vite: `setup.sh` prepends `~/.nvm/versions/node/v22.12.0/bin` to the PATH so the project always builds with a modern Node runtime.

---

## Known limitations
- No background worker to execute scheduled sends (status = `Scheduled` only stores intent).
- Authentication/multi-tenant isolation is not implemented.
- Contact tags remain a comma-separated string (acceptable for demos, slated for normalization later).
- Rich email HTML is rendered via `dangerouslySetInnerHTML`; sanitize before shipping to production.

---

## Backend smoke test

If the backend is running locally (default `http://127.0.0.1:8000`), you can run a quick endpoint smoke test:

```bash
BASE=http://127.0.0.1:8000 ./scripts/backend_smoke.sh
```

This script hits the core API routes (health, contacts CRUD, agent, campaigns CRUD, audience, analytics, SMS logs, Twilio webhook endpoints) and prints `SMOKE OK` on success.

---

## Versioning & releases

This repo follows **Semantic Versioning**: `MAJOR.MINOR.PATCH`.

- Canonical release identifiers are **git tags**: `vX.Y.Z`
- The canonical in-repo version is stored in the root **`VERSION`** file.

### Release steps

1) Update `VERSION` and `CHANGELOG.md`

2) Commit:

```bash
git add VERSION CHANGELOG.md
git commit -m "chore(release): v$(cat VERSION)"
```

3) Tag and push:

```bash
git tag v$(cat VERSION)
git push origin main --tags
```

---

## SMS sending (real + mock)

### Setup

1. Copy environment template:

```bash
cd /Users/vamadha/agentic-marketing-mvp
cp .env.example .env
```

2. Set your real phone number:

```env
LP_SMS_TEST_PHONE=+1YOURNUMBERHERE
```

3. For a first real SMS (Textbelt):

```env
LP_SMS_PROVIDER=textbelt
LP_SMS_MODE=test
LP_TEXTBELT_KEY=textbelt
```

Notes:
- `LP_TEXTBELT_KEY=textbelt_test` enables unlimited *test mode* (no real delivery).
- By default, bulk sends fall back to mock when no real provider is configured.

### Twilio upgrade path

Fill:

```env
LP_SMS_PROVIDER=twilio
LP_SMS_MODE=real
LP_TWILIO_ACCOUNT_SID=
LP_TWILIO_AUTH_TOKEN=
LP_TWILIO_FROM_NUMBER=
```

Optional (webhook validation token override):

```env
LP_TWILIO_WEBHOOK_AUTH_TOKEN=
```

Webhook endpoints:
- `POST /api/sms/twilio/inbound` (STOP/START/HELP)
- `POST /api/sms/twilio/status` (delivery receipts)

### SMS logs

New endpoint + UI:
- `GET /api/sms/logs?status=delivered&provider=twilio`
- Sidebar → **SMS Logs**

---

## Roadmap ideas
- Harden scheduling with a worker (RQ/Celery/APScheduler).
- Promote tags into normalized tables + build segment builders.
- Integrate production ESP/SMS providers (SendGrid/Postmark, Twilio).
- Layer A/B testing and automated optimization loops.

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
| `LP_MAIL_FROM_ADDRESS` | `noreply@agenticmarketingcampaigner.ai` | From address used for emails |
| `LP_MAIL_FROM_NAME` | `Agentic Marketing Campaigner` | Friendly “From” name |

Adjust these in your shell or `.env` before running the backend to target a different SMTP/Mailpit instance.
