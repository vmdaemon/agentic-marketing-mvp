from __future__ import annotations

import os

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

    # If empty, fallback to the existing deterministic seed generator by calling
    # SQLite seeder is not appropriate here; in Postgres-only mode you should
    # migrate existing SQLite data or implement explicit Postgres seed data.
    # For now we only mark that seeding is intentionally a no-op.
    return False


def should_seed_from_env() -> bool:
    return os.getenv("DEMO_SEED", "0").strip() == "1"
