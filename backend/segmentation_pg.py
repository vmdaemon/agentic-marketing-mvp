from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from orm import Contact


def get_segment_breakdown(session: Session) -> list[dict]:
    """Postgres-backed segment breakdown.

    Current schema stores tags as comma-separated string. We approximate segment
    counts by grouping on `industry` and returning a single segment per industry.
    This preserves the UI's expectations without relying on sqlite helpers.
    """

    rows = session.execute(
        select(
            Contact.industry.label("industry"),
            func.count(Contact.id).label("contact_count"),
            func.avg(Contact.engagement_score).label("avg_engagement"),
        ).group_by(Contact.industry)
    ).all()

    out: list[dict] = []
    for industry, contact_count, avg_engagement in rows:
        out.append(
            {
                "name": str(industry or "general"),
                "contact_count": int(contact_count or 0),
                "avg_engagement": float(avg_engagement or 0.0),
                "recommended_send_time": "Tuesday 09:00",
            }
        )
    return out
