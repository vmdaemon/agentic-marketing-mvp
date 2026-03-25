from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select

from agent.campaign_agent import plan_campaign
from auth import _set_user_id_ctx
from db import session_scope
from mailer import send_campaign_email
from models import AnalyticsOut, CampaignCreateFromGoal, CampaignOut, CampaignUpdate
from orm import (
    AgentActivityLog,
    Campaign,
    CampaignAnalytics,
    Contact,
    ContactEngagementEvent,
)
from segmentation_pg import get_segment_breakdown
from sms_service import SMSService
from sms_service import normalize_phone
from unsubscribe import make_unsubscribe_token
from audit import AuditEvent, write_audit_log
from fastapi import Request
from html_sanitize import sanitize_email_html

from pydantic import BaseModel


class SendTestEmailRequest(BaseModel):
    email: str


class SendTestSmsRequest(BaseModel):
    phone: str


router = APIRouter(
    prefix="/api/campaigns",
    tags=["campaigns"],
    dependencies=[Depends(_set_user_id_ctx)],
)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _row_to_campaign(c: Campaign) -> CampaignOut:
    return CampaignOut(
        id=c.id,
        name=c.name,
        goal=c.goal,
        segment=c.segment,
        industry=c.industry,
        email_subject=c.email_subject,
        email_body=c.email_body,
        sms_body=c.sms_body,
        scheduled_at=c.scheduled_at,
        sent_at=c.sent_at,
        schedule_mode=c.schedule_mode,
        timezone=c.timezone,
        cron_expr=c.cron_expr,
        next_run_at=c.next_run_at,
        status=c.status,
        created_at=c.created_at,
    )


def _generate_opens_by_hour(*, seed: int, sent_count: int) -> list[int]:
    # Simple deterministic-ish distribution.
    import random

    r = random.Random(seed)
    hours = [0] * 24
    remaining = max(0, int(sent_count))
    peak_hours = [9, 10, 11, 12, 13, 14, 15, 16]
    while remaining > 0:
        h = r.choice(peak_hours)
        hours[h] += 1
        remaining -= 1
    return hours


@router.get("", response_model=list[CampaignOut])
def list_campaigns() -> list[CampaignOut]:
    with session_scope() as s:
        rows = (
            s.execute(select(Campaign).order_by(Campaign.created_at.desc()))
            .scalars()
            .all()
        )
        return [_row_to_campaign(c) for c in rows]


@router.get("/{campaign_id}", response_model=CampaignOut)
def get_campaign(campaign_id: int) -> CampaignOut:
    with session_scope() as s:
        c = s.get(Campaign, campaign_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Campaign not found")
        return _row_to_campaign(c)


@router.post("", response_model=CampaignOut)
def create_campaign(request: Request, payload: CampaignCreateFromGoal) -> CampaignOut:
    if not payload.goal or len(payload.goal.strip()) < 8:
        raise HTTPException(status_code=422, detail="goal is required")

    with session_scope() as s:
        breakdown = get_segment_breakdown(s)
    plan, activity, _model = plan_campaign(goal=payload.goal, segments=breakdown)

    now = _utcnow()
    scheduled_at = now + timedelta(hours=2)
    status = "Scheduled" if payload.action == "schedule" else "Draft"

    c = Campaign(
        name=payload.name or plan.subject_line or "Campaign",
        goal=payload.goal,
        segment=payload.segment or plan.segment or "general",
        industry=payload.industry or "general",
        email_subject=plan.subject_line or "",
        email_body=sanitize_email_html(plan.email_body or ""),
        sms_body=plan.sms_body or "",
        scheduled_at=scheduled_at if payload.action == "schedule" else None,
        schedule_mode="once" if payload.action == "schedule" else None,
        timezone="UTC" if payload.action == "schedule" else None,
        cron_expr=None,
        next_run_at=None,
        status=status,
        created_at=now,
    )

    with session_scope() as s:
        s.add(c)
        s.flush()
        write_audit_log(
            request,
            AuditEvent(
                action="campaigns.create",
                target_type="campaign",
                target_id=str(c.id),
            ),
        )
        for msg in activity:
            s.add(AgentActivityLog(campaign_id=c.id, message=msg, created_at=now))
        s.refresh(c)
        return _row_to_campaign(c)


@router.put("/{campaign_id}", response_model=CampaignOut)
def update_campaign(
    request: Request, campaign_id: int, payload: CampaignUpdate
) -> CampaignOut:
    with session_scope() as s:
        c = s.get(Campaign, campaign_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Campaign not found")

        for field in (
            "name",
            "goal",
            "segment",
            "industry",
            "email_subject",
            "email_body",
            "sms_body",
            "scheduled_at",
            "schedule_mode",
            "timezone",
            "cron_expr",
            "next_run_at",
            "status",
        ):
            val = getattr(payload, field)
            if val is not None:
                if field == "email_body":
                    setattr(c, field, sanitize_email_html(val))
                else:
                    setattr(c, field, val)

        s.flush()
        write_audit_log(
            request,
            AuditEvent(
                action="campaigns.update",
                target_type="campaign",
                target_id=str(campaign_id),
            ),
        )
        return _row_to_campaign(c)


@router.post("/{campaign_id}/regenerate", response_model=CampaignOut)
def regenerate_campaign(campaign_id: int) -> CampaignOut:
    with session_scope() as s:
        c = s.get(Campaign, campaign_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Campaign not found")
        breakdown = get_segment_breakdown(s)
        plan, activity, _model = plan_campaign(goal=c.goal, segments=breakdown)
        now = _utcnow()
        c.segment = plan.segment or c.segment
        c.email_subject = plan.subject_line or c.email_subject
        c.email_body = sanitize_email_html(plan.email_body or c.email_body)
        c.sms_body = plan.sms_body or c.sms_body
        for msg in activity:
            s.add(AgentActivityLog(campaign_id=c.id, message=msg, created_at=now))
        s.flush()
        return _row_to_campaign(c)


@router.post("/{campaign_id}/schedule", response_model=CampaignOut)
def schedule_campaign(
    request: Request, campaign_id: int, scheduled_at: datetime = Query(...)
) -> CampaignOut:
    with session_scope() as s:
        c = s.get(Campaign, campaign_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Campaign not found")
        c.scheduled_at = scheduled_at
        c.status = "Scheduled"
        c.schedule_mode = "once"
        c.timezone = "UTC"
        c.cron_expr = None
        c.next_run_at = None
        write_audit_log(
            request,
            AuditEvent(
                action="campaigns.schedule",
                target_type="campaign",
                target_id=str(campaign_id),
                metadata={"scheduled_at": scheduled_at.isoformat()},
            ),
        )
        s.flush()
        return _row_to_campaign(c)


@router.post("/{campaign_id}/send")
def send_campaign(
    request: Request,
    campaign_id: int,
    send_email: bool = True,
    send_sms: bool = True,
) -> dict:
    now = _utcnow()
    with session_scope() as s:
        c = s.get(Campaign, campaign_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Campaign not found")

        # recipients: contacts matching segment tag
        recipients = (
            s.execute(select(Contact).where(Contact.tags.like(f"%{c.segment}%")))
            .scalars()
            .all()
        )
        sent_count = len(recipients)
        c.status = "Sent"
        c.sent_at = now
        write_audit_log(
            request,
            AuditEvent(
                action="campaigns.send",
                target_type="campaign",
                target_id=str(campaign_id),
                metadata={"send_email": bool(send_email), "send_sms": bool(send_sms)},
            ),
        )

        # analytics row
        opens_by_hour = _generate_opens_by_hour(
            seed=c.id, sent_count=max(0, int(sent_count * 0.6))
        )
        a = CampaignAnalytics(
            campaign_id=c.id,
            open_rate=0.42,
            click_rate=0.08,
            unsubscribe_rate=0.01,
            sms_delivery_rate=0.95,
            sent_count=sent_count,
            opens_by_hour=json.dumps(opens_by_hour),
            top_clicked_link=None,
            created_at=now,
        )
        s.add(a)

        # engagement events (mock)
        for contact in recipients:
            s.add(
                ContactEngagementEvent(
                    contact_id=contact.id,
                    campaign_id=c.id,
                    opened=False,
                    clicked=False,
                    sent_at=now,
                )
            )
            contact.total_campaigns_received = (
                int(contact.total_campaigns_received or 0) + 1
            )

        s.flush()

        unsubscribe_token = (
            make_unsubscribe_token(contact_id=recipients[0].id) if recipients else ""
        )

    # send side effects outside transaction
    if send_email and sent_count:
        send_campaign_email(
            subject=c.email_subject,
            html_body=sanitize_email_html(c.email_body),
            to_address=recipients[0].email,
            unsubscribe_token=unsubscribe_token,
        )

    if send_sms and sent_count:
        sms = SMSService.from_settings()
        sms.send(
            to_phone=recipients[0].phone or "",
            body=c.sms_body,
            mode="mock",
        )

    return {"ok": True, "sent_count": sent_count}


@router.post("/{campaign_id}/send-test-email")
def send_test_email(
    request: Request, campaign_id: int, payload: SendTestEmailRequest
) -> dict:
    to_email = (payload.email or "").strip()
    if not to_email or "@" not in to_email:
        raise HTTPException(status_code=422, detail="Valid test email is required")

    with session_scope() as s:
        c = s.get(Campaign, campaign_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Campaign not found")
        if not (c.email_subject or "").strip() or not (c.email_body or "").strip():
            raise HTTPException(
                status_code=422, detail="Campaign email subject/body is empty"
            )

        write_audit_log(
            request,
            AuditEvent(
                action="campaigns.send_test_email",
                target_type="campaign",
                target_id=str(campaign_id),
                metadata={"to": to_email},
            ),
        )

        subject = c.email_subject
        html = sanitize_email_html(c.email_body)

    send_campaign_email(
        subject=subject, html_body=html, to_address=to_email, unsubscribe_token=""
    )
    return {"ok": True}


@router.post("/{campaign_id}/send-test-sms")
def send_test_sms(
    request: Request, campaign_id: int, payload: SendTestSmsRequest
) -> dict:
    phone = normalize_phone((payload.phone or "").strip())
    if not phone:
        raise HTTPException(status_code=422, detail="Valid test phone is required")

    with session_scope() as s:
        c = s.get(Campaign, campaign_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Campaign not found")
        if not (c.sms_body or "").strip():
            raise HTTPException(status_code=422, detail="Campaign SMS body is empty")

        write_audit_log(
            request,
            AuditEvent(
                action="campaigns.send_test_sms",
                target_type="campaign",
                target_id=str(campaign_id),
                metadata={"to": phone},
            ),
        )

        body = c.sms_body

    sms = SMSService.from_settings()
    sms.send(to_phone=phone, body=body, mode="mock")
    return {"ok": True}


@router.get("/{campaign_id}/analytics", response_model=list[AnalyticsOut])
def get_campaign_analytics(campaign_id: int) -> list[AnalyticsOut]:
    with session_scope() as s:
        rows = (
            s.execute(
                select(CampaignAnalytics)
                .where(CampaignAnalytics.campaign_id == campaign_id)
                .order_by(CampaignAnalytics.created_at.desc())
            )
            .scalars()
            .all()
        )
        out: list[AnalyticsOut] = []
        for r in rows:
            out.append(
                AnalyticsOut(
                    id=r.id,
                    campaign_id=r.campaign_id,
                    open_rate=r.open_rate,
                    click_rate=r.click_rate,
                    unsubscribe_rate=r.unsubscribe_rate,
                    sms_delivery_rate=r.sms_delivery_rate,
                    sent_count=r.sent_count,
                    opens_by_hour=json.loads(r.opens_by_hour)
                    if r.opens_by_hour
                    else [0] * 24,
                    top_clicked_link=r.top_clicked_link,
                    created_at=r.created_at,
                )
            )
        return out


@router.get("/analytics/all", response_model=list[AnalyticsOut])
def list_all_analytics() -> list[AnalyticsOut]:
    with session_scope() as s:
        rows = (
            s.execute(
                select(CampaignAnalytics).order_by(CampaignAnalytics.created_at.desc())
            )
            .scalars()
            .all()
        )
        return [
            AnalyticsOut(
                id=r.id,
                campaign_id=r.campaign_id,
                open_rate=r.open_rate,
                click_rate=r.click_rate,
                unsubscribe_rate=r.unsubscribe_rate,
                sms_delivery_rate=r.sms_delivery_rate,
                sent_count=r.sent_count,
                opens_by_hour=json.loads(r.opens_by_hour)
                if r.opens_by_hour
                else [0] * 24,
                top_clicked_link=r.top_clicked_link,
                created_at=r.created_at,
            )
            for r in rows
        ]
