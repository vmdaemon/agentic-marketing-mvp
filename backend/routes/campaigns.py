from __future__ import annotations

import ast
import random
import json
import re
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException

from agent.campaign_agent import AgentPlan, plan_campaign
from database import get_conn, utcnow, _generate_opens_by_hour
from mailer import send_campaign_email
from models import AnalyticsOut, CampaignCreateFromGoal, CampaignOut, CampaignUpdate
from settings import settings
from segmentation import get_segment_breakdown, update_contact_engagement


router = APIRouter(prefix="/api/campaigns", tags=["campaigns"])


SEGMENT_INDUSTRY_MAP = {
    "hotel_guest": "hotels",
    "bank_customer": "banking",
    "retail_customer": "retail",
    "utility_customer": "utilities",
    "manufacturing_client": "manufacturing",
    "restaurant_guest": "restaurant",
    "education_student": "education",
}


def _row_to_campaign(row) -> CampaignOut:
    return CampaignOut(
        id=row["id"],
        name=row["name"],
        goal=row["goal"],
        segment=row["segment"],
        industry=row["industry"],
        email_subject=row["email_subject"],
        email_body=row["email_body"],
        sms_body=row["sms_body"],
        scheduled_at=datetime.fromisoformat(row["scheduled_at"])
        if row["scheduled_at"]
        else None,
        status=row["status"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


def _clean_title(text: str) -> str:
    cleaned = text.strip().rstrip(".")
    if len(cleaned) > 60:
        cleaned = cleaned[:57].rstrip() + "…"
    return cleaned or "Growth Initiative"


def _generate_campaign_name(goal: str, plan: AgentPlan) -> str:
    now = datetime.now(timezone.utc)
    segment_label = plan.segment.replace("_", " ").title() if plan.segment else "Campaign"
    title_source = plan.subject_line or goal
    title = _clean_title(title_source)
    timestamp = now.strftime("%b %d %Y %H:%M")
    return f"{segment_label} — {title} ({timestamp} UTC)"


_WEEKDAY_INDEX = {
    "monday": 0,
    "tuesday": 1,
    "wednesday": 2,
    "thursday": 3,
    "friday": 4,
    "saturday": 5,
    "sunday": 6,
}


def _next_weekday_datetime(day_index: int, hour: int, minute: int) -> datetime:
    now = datetime.now(timezone.utc)
    candidate = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
    if candidate.weekday() != day_index:
        days_ahead = (day_index - now.weekday()) % 7
        candidate = candidate + timedelta(days=days_ahead)
    if candidate <= now:
        candidate += timedelta(days=7)
    return candidate


def _resolve_scheduled_at(recommended: str | None) -> str | None:
    if not recommended:
        return None
    value = recommended.strip()
    parsed: dict[str, object] | None = None
    try:
        parsed_json = json.loads(value)
        if isinstance(parsed_json, dict):
            parsed = parsed_json
    except json.JSONDecodeError:
        try:
            parsed_eval = ast.literal_eval(value)
            if isinstance(parsed_eval, dict):
                parsed = parsed_eval
        except Exception:
            parsed = None

    if parsed:
        day = str(parsed.get("day_of_week", "")).lower()
        hour = int(parsed.get("hour", 9) or 9)
        minute = int(parsed.get("minute", 0) or 0)
        if day in _WEEKDAY_INDEX:
            dt = _next_weekday_datetime(_WEEKDAY_INDEX[day], hour, minute)
            return dt.isoformat()

    match = re.match(r"(?P<day>[A-Za-z]+)\s+(?P<hour>\d{1,2}):(?P<minute>\d{2})", value)
    if match:
        day = match.group("day").lower()
        hour = int(match.group("hour"))
        minute = int(match.group("minute"))
        if day in _WEEKDAY_INDEX:
            dt = _next_weekday_datetime(_WEEKDAY_INDEX[day], hour, minute)
            return dt.isoformat()

    # fallback: schedule 2 hours from now
    fallback = datetime.now(timezone.utc) + timedelta(hours=2)
    return fallback.isoformat()


def _log(conn, message: str, campaign_id: int | None = None) -> None:
    conn.execute(
        "INSERT INTO agent_activity_log (campaign_id, message, created_at) VALUES (?, ?, ?)",
        (campaign_id, message, datetime.utcnow().isoformat()),
    )


@router.get("", response_model=list[CampaignOut])
def list_campaigns() -> list[CampaignOut]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM campaigns ORDER BY created_at DESC"
        ).fetchall()
    return [_row_to_campaign(r) for r in rows]


@router.post("", response_model=CampaignOut)
def create_campaign_from_goal(payload: CampaignCreateFromGoal) -> CampaignOut:
    with get_conn() as conn:
        breakdown = get_segment_breakdown(conn)
    if payload.plan_preview:
        plan_preview = payload.plan_preview
        plan = AgentPlan(
            segment=str(plan_preview.segment),
            subject_line=str(plan_preview.subject_line)[:60],
            email_body=str(plan_preview.email_body),
            sms_body=str(plan_preview.sms_body)[:200],
            recommended_send_time=str(plan_preview.recommended_send_time),
            reasoning=str(plan_preview.reasoning or ""),
        )
        activity = list(plan_preview.activity or [])
        activity.append("Using existing preview → no additional agent call required")
        model_used = "preview"
        segment_breakdown = [dict(item) for item in plan_preview.segment_breakdown or []]
    else:
        segment_breakdown = breakdown if breakdown else []
        plan, activity, model_used = plan_campaign(goal=payload.goal, segments=segment_breakdown)

    name = payload.name or _generate_campaign_name(payload.goal, plan)
    industry_value = payload.industry or SEGMENT_INDUSTRY_MAP.get(plan.segment, "general")

    if payload.action == "schedule":
        status = "Scheduled"
        scheduled_at_val = _resolve_scheduled_at(plan.recommended_send_time)
    else:
        status = "Draft"
        scheduled_at_val = None

    with get_conn() as conn:
        _log(conn, f"Agent model used → {model_used}")
        for msg in activity:
            _log(conn, msg)

        cur = conn.execute(
            """
            INSERT INTO campaigns
              (name, goal, segment, industry, email_subject, email_body, sms_body, scheduled_at, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                name,
                payload.goal,
                plan.segment,
                industry_value,
                plan.subject_line,
                plan.email_body,
                plan.sms_body,
                scheduled_at_val,
                status,
                utcnow(),
            ),
        )
        campaign_id = int(cur.lastrowid)
        _log(
            conn,
            f"Created campaign ({status}) → id={campaign_id}",
            campaign_id=campaign_id,
        )
        if payload.action == "schedule" and scheduled_at_val:
            _log(
                conn,
                f"Campaign scheduled for {scheduled_at_val} (UTC) based on recommended send time",
                campaign_id=campaign_id,
            )
        row = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
    return _row_to_campaign(row)


@router.get("/{campaign_id}", response_model=CampaignOut)
def get_campaign(campaign_id: int) -> CampaignOut:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return _row_to_campaign(row)


@router.put("/{campaign_id}", response_model=CampaignOut)
def update_campaign(campaign_id: int, payload: CampaignUpdate) -> CampaignOut:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Campaign not found")

        def pick(field: str, new):
            return new if new is not None else row[field]

        scheduled = row["scheduled_at"]
        if payload.scheduled_at is not None:
            scheduled = payload.scheduled_at.isoformat()
        elif payload.status and payload.status.lower() == "draft":
            scheduled = None

        conn.execute(
            """
            UPDATE campaigns
            SET name=?, goal=?, segment=?, industry=?, email_subject=?, email_body=?, sms_body=?, scheduled_at=?, status=?
            WHERE id=?
            """,
            (
                pick("name", payload.name),
                pick("goal", payload.goal),
                pick("segment", payload.segment),
                pick("industry", payload.industry),
                pick("email_subject", payload.email_subject),
                pick("email_body", payload.email_body),
                pick("sms_body", payload.sms_body),
                scheduled,
                pick("status", payload.status),
                campaign_id,
            ),
        )
        _log(conn, "Campaign updated by user", campaign_id=campaign_id)
        updated = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
    return _row_to_campaign(updated)


@router.post("/{campaign_id}/regenerate", response_model=CampaignOut)
def regenerate_campaign(campaign_id: int) -> CampaignOut:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Campaign not found")

    with get_conn() as conn:
        breakdown = get_segment_breakdown(conn)
    plan, activity, model_used = plan_campaign(goal=row["goal"], segments=breakdown if breakdown else [])

    with get_conn() as conn:
        _log(conn, f"Regenerating via agent ({model_used})", campaign_id=campaign_id)
        for msg in activity:
            _log(conn, msg, campaign_id=campaign_id)
        conn.execute(
            """
            UPDATE campaigns
            SET segment=?, industry=?, email_subject=?, email_body=?, sms_body=?, status=?
            WHERE id=?
            """,
            (
                plan.segment,
                SEGMENT_INDUSTRY_MAP.get(plan.segment, row["industry"]),
                plan.subject_line,
                plan.email_body,
                plan.sms_body,
                row["status"],
                campaign_id,
            ),
        )
        updated = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
    return _row_to_campaign(updated)


def _generate_mock_analytics() -> tuple[float, float, float, float]:
    open_rate = round(random.uniform(0.18, 0.52), 3)
    click_rate = round(random.uniform(0.02, min(0.18, open_rate * 0.45)), 3)
    unsubscribe_rate = round(random.uniform(0.001, 0.012), 3)
    sms_delivery_rate = round(random.uniform(0.93, 0.995), 3)
    return open_rate, click_rate, unsubscribe_rate, sms_delivery_rate


@router.post("/{campaign_id}/send", response_model=AnalyticsOut)
def send_campaign_now(campaign_id: int) -> AnalyticsOut:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Campaign not found")

        recipients_rows = conn.execute(
            "SELECT id, name, email FROM contacts WHERE tags LIKE ?",
            (f"%{row['segment']}%",),
        ).fetchall()
        recipients = [{"name": r["name"], "email": r["email"]} for r in recipients_rows]
        sent_count = 0
        try:
            sent_count = send_campaign_email(
                subject=row["email_subject"],
                html_body=row["email_body"],
                recipients=recipients,
            )
            if sent_count:
                _log(
                    conn,
                    f"Dispatched email via SMTP ({settings.smtp_host}:{settings.smtp_port}) "
                    f"to {sent_count} recipient(s)",
                    campaign_id=campaign_id,
                )
            else:
                _log(
                    conn,
                    "SMTP dispatch skipped (no matching recipients)",
                    campaign_id=campaign_id,
                )
        except Exception as exc:  # pragma: no cover - best-effort logging
            _log(
                conn,
                f"SMTP dispatch failed → {exc}",
                campaign_id=campaign_id,
            )

        conn.execute("UPDATE campaigns SET status=? WHERE id=?", ("Sent", campaign_id))
        _log(conn, "Campaign sent (mock)", campaign_id=campaign_id)

        open_rate, click_rate, unsub_rate, sms_delivery = _generate_mock_analytics()
        sent_total = sent_count if sent_count else len(recipients_rows)
        estimated_opens = max(0, int(round(sent_total * open_rate)))
        opens_by_hour = _generate_opens_by_hour(estimated_opens)
        cur = conn.execute(
            """
            INSERT INTO campaign_analytics
              (campaign_id, open_rate, click_rate, unsubscribe_rate, sms_delivery_rate,
               sent_count, opens_by_hour, top_clicked_link, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                campaign_id,
                open_rate,
                click_rate,
                unsub_rate,
                sms_delivery,
                sent_total,
                json.dumps(opens_by_hour),
                "CTA Button",
                utcnow(),
            ),
        )
        analytics_id = int(cur.lastrowid)
        r = conn.execute(
            "SELECT * FROM campaign_analytics WHERE id = ?", (analytics_id,)
        ).fetchone()

        # Update per-contact engagement stats based on simulated engagement.
        for recipient_row in recipients_rows:
            contact_id = recipient_row["id"]
            sent_at = utcnow()
            opened = random.random() < open_rate
            click_probability = click_rate / open_rate if open_rate > 0 else 0.0
            clicked = opened and (random.random() < click_probability)
            conn.execute(
                """
                INSERT INTO contact_engagement_events (contact_id, campaign_id, opened, clicked, sent_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (contact_id, campaign_id, 1 if opened else 0, 1 if clicked else 0, sent_at),
            )
            update_contact_engagement(conn, contact_id)

    opens_payload = json.loads(r["opens_by_hour"]) if r["opens_by_hour"] else [0] * 24
    return AnalyticsOut(
        id=r["id"],
        campaign_id=r["campaign_id"],
        open_rate=r["open_rate"],
        click_rate=r["click_rate"],
        unsubscribe_rate=r["unsubscribe_rate"],
        sms_delivery_rate=r["sms_delivery_rate"],
        sent_count=r["sent_count"],
        opens_by_hour=opens_payload,
        top_clicked_link=r["top_clicked_link"],
        created_at=datetime.fromisoformat(r["created_at"]),
    )


@router.post("/{campaign_id}/schedule", response_model=CampaignOut)
def schedule_campaign(campaign_id: int, scheduled_at: datetime) -> CampaignOut:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Campaign not found")
        conn.execute(
            "UPDATE campaigns SET scheduled_at=?, status=? WHERE id=?",
            (scheduled_at.isoformat(), "Scheduled", campaign_id),
        )
        _log(
            conn,
            f"Campaign scheduled for {scheduled_at.isoformat()} (UTC)",
            campaign_id=campaign_id,
        )
        updated = conn.execute(
            "SELECT * FROM campaigns WHERE id = ?", (campaign_id,)
        ).fetchone()
    return _row_to_campaign(updated)


@router.get("/{campaign_id}/analytics", response_model=list[AnalyticsOut])
def get_campaign_analytics(campaign_id: int) -> list[AnalyticsOut]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM campaign_analytics WHERE campaign_id = ? ORDER BY created_at DESC",
            (campaign_id,),
        ).fetchall()
    out: list[AnalyticsOut] = []
    for r in rows:
        opens_payload = json.loads(r["opens_by_hour"]) if r["opens_by_hour"] else [0] * 24
        out.append(
            AnalyticsOut(
                id=r["id"],
                campaign_id=r["campaign_id"],
                open_rate=r["open_rate"],
                click_rate=r["click_rate"],
                unsubscribe_rate=r["unsubscribe_rate"],
                sms_delivery_rate=r["sms_delivery_rate"],
                sent_count=r["sent_count"],
                opens_by_hour=opens_payload,
                top_clicked_link=r["top_clicked_link"],
                created_at=datetime.fromisoformat(r["created_at"]),
            )
        )
    return out


@router.get("/analytics/all", response_model=list[AnalyticsOut])
def list_all_analytics() -> list[AnalyticsOut]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM campaign_analytics ORDER BY created_at DESC"
        ).fetchall()
    return [
        AnalyticsOut(
            id=r["id"],
            campaign_id=r["campaign_id"],
            open_rate=r["open_rate"],
            click_rate=r["click_rate"],
            unsubscribe_rate=r["unsubscribe_rate"],
            sms_delivery_rate=r["sms_delivery_rate"],
            sent_count=r["sent_count"],
            opens_by_hour=json.loads(r["opens_by_hour"]) if r["opens_by_hour"] else [0] * 24,
            top_clicked_link=r["top_clicked_link"],
            created_at=datetime.fromisoformat(r["created_at"]),
        )
        for r in rows
    ]
