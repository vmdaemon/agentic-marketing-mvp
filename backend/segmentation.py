from __future__ import annotations

from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from typing import Iterable

import sqlite3

SEGMENT_TAGS = {"champions", "engaged", "at_risk", "lost", "new"}
DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
DEFAULT_SEND_TIME = "Tuesday 09:00"


def _parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        dt = datetime.fromisoformat(value)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except ValueError:
        return None


def _format_send_time(day_index: int, hour: int) -> str:
    day_index = day_index % 7
    hour = max(0, min(23, hour))
    return f"{DAY_NAMES[day_index]} {hour:02d}:00"


def _determine_segment(
    score: float,
    created_at: datetime | None,
    last_opened: datetime | None,
    now: datetime,
) -> str:
    if created_at and (now - created_at) < timedelta(days=30):
        return "new"
    if score > 0.8:
        return "champions"
    if 0.5 <= score <= 0.8:
        return "engaged"
    if 0.2 <= score < 0.5 and (last_opened is None or (now - last_opened) > timedelta(days=30)):
        return "at_risk"
    if score < 0.2 or (last_opened is None or (now - last_opened) > timedelta(days=90)):
        return "lost"
    # Fallback when engagement_score is between bands but not caught above
    return "engaged" if score >= 0.5 else "at_risk"


def update_contact_engagement(conn: sqlite3.Connection, contact_id: int) -> dict | None:
    contact = conn.execute("SELECT * FROM contacts WHERE id = ?", (contact_id,)).fetchone()
    if not contact:
        return None

    stats = conn.execute(
        """
        SELECT
          COUNT(*) AS total,
          MAX(CASE WHEN opened = 1 THEN sent_at END) AS last_opened,
          MAX(CASE WHEN clicked = 1 THEN sent_at END) AS last_clicked
        FROM contact_engagement_events
        WHERE contact_id = ?
        """,
        (contact_id,),
    ).fetchone()

    recent_events = conn.execute(
        """
        SELECT opened, clicked, sent_at
        FROM contact_engagement_events
        WHERE contact_id = ?
        ORDER BY sent_at DESC
        LIMIT 5
        """,
        (contact_id,),
    ).fetchall()

    now = datetime.now(timezone.utc)
    created_at = _parse_dt(contact["created_at"])
    last_open_dt = _parse_dt(stats["last_opened"]) if stats else None
    last_click_dt = _parse_dt(stats["last_clicked"]) if stats else None
    total_received = int(stats["total"]) if stats and stats["total"] is not None else 0

    if total_received <= 0:
        stored_last_open = _parse_dt(contact["last_opened_at"])
        stored_last_click = _parse_dt(contact["last_clicked_at"])
        score = float(contact["engagement_score"] or 0.0)
        segment_tag = _determine_segment(score, created_at, stored_last_open, now)
        tags = [t for t in (contact["tags"] or "").split(",") if t]
        tags = [t for t in tags if t not in SEGMENT_TAGS]
        if segment_tag:
            tags.append(segment_tag)
        conn.execute(
            """
            UPDATE contacts
            SET
              last_opened_at = ?,
              last_clicked_at = ?,
              total_campaigns_received = COALESCE(total_campaigns_received, 0),
              engagement_score = ?,
              tags = ?
            WHERE id = ?
            """,
            (
                stored_last_open.isoformat() if stored_last_open else None,
                stored_last_click.isoformat() if stored_last_click else None,
                round(score, 3),
                ",".join(tags),
                contact_id,
            ),
        )
        return {
            "segment": segment_tag,
            "engagement_score": round(score, 3),
            "last_opened_at": stored_last_open,
            "total_campaigns_received": 0,
        }

    opened_last_three = len(recent_events) >= 3 and all(ev["opened"] for ev in recent_events[:3])
    opened_in_last_five = any(ev["opened"] for ev in recent_events)
    inactive_90 = last_open_dt is None or (now - last_open_dt) > timedelta(days=90)

    if opened_last_three:
        score = 1.0
    elif opened_in_last_five:
        score = 0.5
    elif not inactive_90:
        # Engaged recently but not enough to trigger higher tiers.
        score = 0.2
    else:
        score = 0.0

    segment_tag = _determine_segment(score, created_at, last_open_dt, now)

    tags = [t for t in (contact["tags"] or "").split(",") if t]
    tags = [t for t in tags if t not in SEGMENT_TAGS]
    if segment_tag:
        tags.append(segment_tag)

    conn.execute(
        """
        UPDATE contacts
        SET
          last_opened_at = ?,
          last_clicked_at = ?,
          total_campaigns_received = ?,
          engagement_score = ?,
          tags = ?
        WHERE id = ?
        """,
        (
            last_open_dt.isoformat() if last_open_dt else None,
            last_click_dt.isoformat() if last_click_dt else None,
            total_received,
            round(score, 3),
            ",".join(tags),
            contact_id,
        ),
    )

    return {
        "segment": segment_tag,
        "engagement_score": round(score, 3),
        "last_opened_at": last_open_dt,
        "total_campaigns_received": total_received,
    }


def ensure_all_contacts_up_to_date(conn: sqlite3.Connection) -> None:
    ids = [row["id"] for row in conn.execute("SELECT id FROM contacts").fetchall()]
    for cid in ids:
        update_contact_engagement(conn, cid)


def _recommended_time_from_datetimes(datetimes: Iterable[datetime]) -> str:
    dts = [dt for dt in datetimes if dt is not None]
    if not dts:
        return DEFAULT_SEND_TIME

    day_counts = Counter(dt.weekday() for dt in dts)
    common_day, _ = day_counts.most_common(1)[0]
    common_hours = [dt.hour for dt in dts if dt.weekday() == common_day] or [dt.hour for dt in dts]
    avg_hour = round(sum(common_hours) / len(common_hours))
    return _format_send_time(common_day, avg_hour)


def get_segment_breakdown(conn: sqlite3.Connection) -> list[dict]:
    ensure_all_contacts_up_to_date(conn)

    rows = conn.execute(
        "SELECT id, tags, engagement_score, last_opened_at FROM contacts"
    ).fetchall()
    counts: dict[str, int] = defaultdict(int)
    score_totals: dict[str, float] = defaultdict(float)
    open_times: dict[str, list[datetime]] = defaultdict(list)

    for row in rows:
        tags = [t for t in (row["tags"] or "").split(",") if t]
        segment = next((t for t in tags if t in SEGMENT_TAGS), None)
        if not segment:
            continue
        counts[segment] += 1
        score_totals[segment] += float(row["engagement_score"] or 0.0)
        last_open = _parse_dt(row["last_opened_at"])
        if last_open:
            open_times[segment].append(last_open)

    breakdown: list[dict] = []
    for segment, count in counts.items():
        avg_score = score_totals[segment] / count if count else 0.0
        recommended_send_time = _recommended_time_from_datetimes(open_times.get(segment, []))
        breakdown.append(
            {
                "name": segment,
                "contact_count": count,
                "avg_engagement": round(avg_score, 3),
                "recommended_send_time": recommended_send_time,
            }
        )

    # Ensure predictable ordering: champions > engaged > at_risk > lost > new, then by name.
    order = {"champions": 0, "engaged": 1, "at_risk": 2, "lost": 3, "new": 4}
    breakdown.sort(key=lambda item: (order.get(item["name"], 99), -item["contact_count"]))
    return breakdown
