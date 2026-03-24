from __future__ import annotations

import json
import os
import sqlite3
from datetime import datetime
from pathlib import Path

from sqlalchemy import text

from db import session_scope


SQLITE_PATH = Path(__file__).resolve().parent / "app.db"


def _row_get(row: sqlite3.Row, key: str, default=None):
    return row[key] if key in row.keys() else default


def _parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        return datetime.fromisoformat(value)
    except Exception:
        return None


def main() -> None:
    if not os.getenv("DATABASE_URL"):
        raise SystemExit("DATABASE_URL is required")
    if not SQLITE_PATH.exists():
        raise SystemExit(f"SQLite DB not found at {SQLITE_PATH}")

    sqlite = sqlite3.connect(SQLITE_PATH)
    sqlite.row_factory = sqlite3.Row

    with session_scope() as s:
        # Contacts
        contacts = sqlite.execute("SELECT * FROM contacts ORDER BY id").fetchall()
        for c in contacts:
            s.execute(
                text(
                    """
                    INSERT INTO contacts (
                      id, name, email, phone, tags, company, industry, created_at,
                      last_opened_at, last_clicked_at, total_campaigns_received, engagement_score,
                      sms_opted_out, sms_opted_out_at, sms_opt_out_source
                    ) VALUES (
                      :id, :name, :email, :phone, :tags, :company, :industry, :created_at,
                      :last_opened_at, :last_clicked_at, :total_campaigns_received, :engagement_score,
                      :sms_opted_out, :sms_opted_out_at, :sms_opt_out_source
                    )
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": c["id"],
                    "name": c["name"],
                    "email": c["email"],
                    "phone": c["phone"],
                    "tags": c["tags"],
                    "company": c["company"],
                    "industry": c["industry"],
                    "created_at": _parse_dt(c["created_at"]),
                    "last_opened_at": _parse_dt(c["last_opened_at"]),
                    "last_clicked_at": _parse_dt(c["last_clicked_at"]),
                    "total_campaigns_received": c["total_campaigns_received"],
                    "engagement_score": c["engagement_score"],
                    "sms_opted_out": bool(_row_get(c, "sms_opted_out", 0)),
                    "sms_opted_out_at": _parse_dt(_row_get(c, "sms_opted_out_at")),
                    "sms_opt_out_source": _row_get(c, "sms_opt_out_source"),
                },
            )

        # Campaigns
        campaigns = sqlite.execute("SELECT * FROM campaigns ORDER BY id").fetchall()
        for c in campaigns:
            s.execute(
                text(
                    """
                    INSERT INTO campaigns (
                      id, name, goal, segment, industry, email_subject, email_body, sms_body,
                      scheduled_at, schedule_mode, timezone, cron_expr, next_run_at,
                      status, created_at
                    ) VALUES (
                      :id, :name, :goal, :segment, :industry, :email_subject, :email_body, :sms_body,
                      :scheduled_at, :schedule_mode, :timezone, :cron_expr, :next_run_at,
                      :status, :created_at
                    )
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": c["id"],
                    "name": c["name"],
                    "goal": c["goal"],
                    "segment": c["segment"],
                    "industry": c["industry"],
                    "email_subject": c["email_subject"],
                    "email_body": c["email_body"],
                    "sms_body": c["sms_body"],
                    "scheduled_at": _parse_dt(c["scheduled_at"]),
                    "schedule_mode": _row_get(c, "schedule_mode"),
                    "timezone": _row_get(c, "timezone"),
                    "cron_expr": _row_get(c, "cron_expr"),
                    "next_run_at": _parse_dt(_row_get(c, "next_run_at")),
                    "status": c["status"],
                    "created_at": _parse_dt(c["created_at"]),
                },
            )

        # campaign_analytics
        analytics = sqlite.execute(
            "SELECT * FROM campaign_analytics ORDER BY id"
        ).fetchall()
        for a in analytics:
            s.execute(
                text(
                    """
                    INSERT INTO campaign_analytics (
                      id, campaign_id, open_rate, click_rate, unsubscribe_rate, sms_delivery_rate,
                      sent_count, opens_by_hour, top_clicked_link, created_at
                    ) VALUES (
                      :id, :campaign_id, :open_rate, :click_rate, :unsubscribe_rate, :sms_delivery_rate,
                      :sent_count, :opens_by_hour, :top_clicked_link, :created_at
                    )
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": a["id"],
                    "campaign_id": a["campaign_id"],
                    "open_rate": a["open_rate"],
                    "click_rate": a["click_rate"],
                    "unsubscribe_rate": a["unsubscribe_rate"],
                    "sms_delivery_rate": a["sms_delivery_rate"],
                    "sent_count": _row_get(a, "sent_count", 0),
                    "opens_by_hour": _row_get(a, "opens_by_hour"),
                    "top_clicked_link": _row_get(a, "top_clicked_link"),
                    "created_at": _parse_dt(a["created_at"]),
                },
            )

        # agent_activity_log
        logs = sqlite.execute("SELECT * FROM agent_activity_log ORDER BY id").fetchall()
        for l in logs:
            s.execute(
                text(
                    """
                    INSERT INTO agent_activity_log (id, campaign_id, message, created_at)
                    VALUES (:id, :campaign_id, :message, :created_at)
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": l["id"],
                    "campaign_id": l["campaign_id"],
                    "message": l["message"],
                    "created_at": _parse_dt(l["created_at"]),
                },
            )

        # audience include/exclude
        includes = sqlite.execute("SELECT * FROM campaign_audience_includes").fetchall()
        for r in includes:
            s.execute(
                text(
                    """
                    INSERT INTO campaign_audience_includes (campaign_id, contact_id, created_at)
                    VALUES (:campaign_id, :contact_id, :created_at)
                    ON CONFLICT (campaign_id, contact_id) DO NOTHING
                    """
                ),
                {
                    "campaign_id": r["campaign_id"],
                    "contact_id": r["contact_id"],
                    "created_at": _parse_dt(r["created_at"]),
                },
            )

        excludes = sqlite.execute("SELECT * FROM campaign_audience_excludes").fetchall()
        for r in excludes:
            s.execute(
                text(
                    """
                    INSERT INTO campaign_audience_excludes (campaign_id, contact_id, created_at)
                    VALUES (:campaign_id, :contact_id, :created_at)
                    ON CONFLICT (campaign_id, contact_id) DO NOTHING
                    """
                ),
                {
                    "campaign_id": r["campaign_id"],
                    "contact_id": r["contact_id"],
                    "created_at": _parse_dt(r["created_at"]),
                },
            )

        # engagement events
        events = sqlite.execute(
            "SELECT * FROM contact_engagement_events ORDER BY id"
        ).fetchall()
        for e in events:
            s.execute(
                text(
                    """
                    INSERT INTO contact_engagement_events (
                      id, contact_id, campaign_id, opened, clicked, sent_at
                    ) VALUES (
                      :id, :contact_id, :campaign_id, :opened, :clicked, :sent_at
                    )
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": e["id"],
                    "contact_id": e["contact_id"],
                    "campaign_id": e["campaign_id"],
                    "opened": bool(e["opened"]),
                    "clicked": bool(e["clicked"]),
                    "sent_at": _parse_dt(e["sent_at"]),
                },
            )

        # sms_messages
        sms = sqlite.execute("SELECT * FROM sms_messages ORDER BY id").fetchall()
        for m in sms:
            s.execute(
                text(
                    """
                    INSERT INTO sms_messages (
                      id, campaign_id, contact_id, provider, to_phone, from_phone, body,
                      status, error_code, error_message, provider_message_id, quota_remaining,
                      created_at, updated_at, delivered_at
                    ) VALUES (
                      :id, :campaign_id, :contact_id, :provider, :to_phone, :from_phone, :body,
                      :status, :error_code, :error_message, :provider_message_id, :quota_remaining,
                      :created_at, :updated_at, :delivered_at
                    )
                    ON CONFLICT (id) DO NOTHING
                    """
                ),
                {
                    "id": m["id"],
                    "campaign_id": m["campaign_id"],
                    "contact_id": m["contact_id"],
                    "provider": m["provider"],
                    "to_phone": m["to_phone"],
                    "from_phone": m["from_phone"],
                    "body": m["body"],
                    "status": m["status"],
                    "error_code": m["error_code"],
                    "error_message": m["error_message"],
                    "provider_message_id": m["provider_message_id"],
                    "quota_remaining": m["quota_remaining"],
                    "created_at": _parse_dt(m["created_at"]),
                    "updated_at": _parse_dt(m["updated_at"]),
                    "delivered_at": _parse_dt(m["delivered_at"]),
                },
            )

        # Align sequences to max(id) for each table with a serial id.
        for table in [
            "contacts",
            "campaigns",
            "campaign_analytics",
            "agent_activity_log",
            "contact_engagement_events",
            "sms_messages",
        ]:
            sql = (
                "SELECT setval(pg_get_serial_sequence(:t, 'id'), "
                f"COALESCE((SELECT MAX(id) FROM {table}), 1), true)"
            )
            s.execute(text(sql), {"t": table})

    print(f"Migrated contacts={len(contacts)} campaigns={len(campaigns)}")


if __name__ == "__main__":
    main()
