# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog, and this project follows Semantic Versioning (SemVer).

## [Unreleased]

## [0.2.1] - 2026-03-24
### Added
- Global email unsubscribe flow: signed token, `/api/unsubscribe`, contact-level opt-out, unsubscribe footer link.

## [0.2.0] - 2026-03-24
### Added
- PostgreSQL support via `DATABASE_URL`.
- Alembic migrations + initial schema.
- SQLite -> Postgres migration script: `backend/migrate_sqlite_to_postgres.py`.
- Optional Postgres seed hook behind `DEMO_SEED=1` (append-only).

## [0.1.0] - 2026-03-24
### Added
- Initial release: campaign generation (Ollama + mock fallback), templates, contacts, campaigns, analytics.
- Scheduling modal (one-time + cron persist-only) + schedule summary display.
- Segment override selector (pre-approve + post-save).
- Backend endpoint smoke test script: `scripts/backend_smoke.sh`.
