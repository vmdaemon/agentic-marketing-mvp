from __future__ import annotations

import os

from datetime import datetime, timezone

from sqlalchemy import select

from db import session_scope
from orm import Campaign, Contact


def seed_if_empty() -> bool:
    """Append-only demo seeding.

    Seeds only when the database appears empty, to avoid destructive behavior.
    Returns True if seeding ran.
    """

    with session_scope() as s:
        has_contacts = s.execute(select(Contact.id).limit(1)).first() is not None
        has_campaigns = s.execute(select(Campaign.id).limit(1)).first() is not None
        if has_contacts or has_campaigns:
            return False

        now = datetime.now(timezone.utc)
        contacts = [
            Contact(
                name="Ada Lovelace",
                email="ada@example.com",
                phone="+15555550101",
                tags="general,champions",
                company="Analytical Engines",
                industry="general",
                created_at=now,
                last_opened_at=None,
                last_clicked_at=None,
                total_campaigns_received=0,
                engagement_score=0.0,
                sms_opted_out=False,
                sms_opted_out_at=None,
                sms_opt_out_source=None,
                email_opted_out=False,
                email_opted_out_at=None,
                email_opt_out_source=None,
            ),
            Contact(
                name="Grace Hopper",
                email="grace@example.com",
                phone="+15555550102",
                tags="general,engaged",
                company="Navy",
                industry="general",
                created_at=now,
                last_opened_at=None,
                last_clicked_at=None,
                total_campaigns_received=0,
                engagement_score=0.0,
                sms_opted_out=False,
                sms_opted_out_at=None,
                sms_opt_out_source=None,
                email_opted_out=False,
                email_opted_out_at=None,
                email_opt_out_source=None,
            ),
        ]
        for c in contacts:
            s.add(c)
        s.flush()

        camp = Campaign(
            name="Welcome Campaign",
            goal="Welcome new contacts and introduce the product",
            segment="general",
            industry="general",
            email_subject="Welcome to Launchpad",
            email_body="<p>Hello!</p><p>Welcome aboard.</p>",
            sms_body="Welcome aboard!",
            scheduled_at=None,
            schedule_mode=None,
            timezone=None,
            cron_expr=None,
            next_run_at=None,
            status="Draft",
            created_at=now,
        )
        s.add(camp)
        return True


def should_seed_from_env() -> bool:
    return os.getenv("DEMO_SEED", "0").strip() == "1"
