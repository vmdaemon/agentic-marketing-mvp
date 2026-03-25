from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select

from auth import _set_user_id_ctx
from db import session_scope
from orm import (
    Campaign,
    CampaignAudienceExclude,
    CampaignAudienceInclude,
    Contact,
)


router = APIRouter(
    prefix="/api/campaigns",
    tags=["audience"],
    dependencies=[Depends(_set_user_id_ctx)],
)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _ensure_campaign(s, campaign_id: int) -> Campaign:
    c = s.get(Campaign, campaign_id)
    if c is None:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return c


def _ensure_contact(s, contact_id: int) -> Contact:
    c = s.get(Contact, contact_id)
    if c is None:
        raise HTTPException(status_code=404, detail="Contact not found")
    return c


def compute_audience(s, campaign_id: int) -> tuple[list[dict], dict]:
    campaign = _ensure_campaign(s, campaign_id)
    segment = campaign.segment

    base = (
        s.execute(
            select(Contact)
            .where(Contact.tags.like(f"%{segment}%"))
            .order_by(Contact.name)
        )
        .scalars()
        .all()
    )
    base_ids = {int(r.id) for r in base}

    includes = (
        s.execute(
            select(Contact)
            .join(
                CampaignAudienceInclude,
                CampaignAudienceInclude.contact_id == Contact.id,
            )
            .where(CampaignAudienceInclude.campaign_id == campaign_id)
            .order_by(Contact.name)
        )
        .scalars()
        .all()
    )
    include_ids = {int(r.id) for r in includes}

    excludes = (
        s.execute(
            select(Contact)
            .join(
                CampaignAudienceExclude,
                CampaignAudienceExclude.contact_id == Contact.id,
            )
            .where(CampaignAudienceExclude.campaign_id == campaign_id)
            .order_by(Contact.name)
        )
        .scalars()
        .all()
    )
    exclude_ids = {int(r.id) for r in excludes}

    final_ids = (base_ids | include_ids) - exclude_ids

    if final_ids:
        final = (
            s.execute(
                select(Contact).where(Contact.id.in_(final_ids)).order_by(Contact.name)
            )
            .scalars()
            .all()
        )
    else:
        final = []

    payload = [
        {
            "id": c.id,
            "name": c.name,
            "email": c.email,
            "phone": c.phone,
            "sms_opted_out": 1 if c.sms_opted_out else 0,
        }
        for c in final
    ]
    summary = {
        "segment": segment,
        "segment_count": len(base_ids),
        "included_count": len(include_ids),
        "excluded_count": len(exclude_ids),
        "final_count": len(final_ids),
    }
    return payload, summary


@router.get("/{campaign_id}/audience")
def get_campaign_audience(campaign_id: int) -> dict:
    with session_scope() as s:
        audience, summary = compute_audience(s, campaign_id)
    return {"summary": summary, "audience": audience}


@router.post("/{campaign_id}/audience/include")
def include_contact(campaign_id: int, payload: dict) -> dict:
    contact_id = int(payload.get("contact_id") or 0)
    if not contact_id:
        raise HTTPException(status_code=400, detail="contact_id required")
    with session_scope() as s:
        _ensure_campaign(s, campaign_id)
        _ensure_contact(s, contact_id)
        # Upsert-ish behavior
        exists = s.get(
            CampaignAudienceInclude,
            {"campaign_id": campaign_id, "contact_id": contact_id},
        )
        if exists is None:
            s.add(
                CampaignAudienceInclude(
                    campaign_id=campaign_id,
                    contact_id=contact_id,
                    created_at=_utcnow(),
                )
            )
        # remove from excludes
        ex = s.get(
            CampaignAudienceExclude,
            {"campaign_id": campaign_id, "contact_id": contact_id},
        )
        if ex is not None:
            s.delete(ex)

        audience, summary = compute_audience(s, campaign_id)
    return {"summary": summary, "audience": audience}


@router.post("/{campaign_id}/audience/exclude")
def exclude_contact(campaign_id: int, payload: dict) -> dict:
    contact_id = int(payload.get("contact_id") or 0)
    if not contact_id:
        raise HTTPException(status_code=400, detail="contact_id required")
    with session_scope() as s:
        _ensure_campaign(s, campaign_id)
        _ensure_contact(s, contact_id)
        exists = s.get(
            CampaignAudienceExclude,
            {"campaign_id": campaign_id, "contact_id": contact_id},
        )
        if exists is None:
            s.add(
                CampaignAudienceExclude(
                    campaign_id=campaign_id,
                    contact_id=contact_id,
                    created_at=_utcnow(),
                )
            )
        inc = s.get(
            CampaignAudienceInclude,
            {"campaign_id": campaign_id, "contact_id": contact_id},
        )
        if inc is not None:
            s.delete(inc)
        audience, summary = compute_audience(s, campaign_id)
    return {"summary": summary, "audience": audience}


@router.post("/{campaign_id}/audience/clear")
def clear_overrides(campaign_id: int) -> dict:
    with session_scope() as s:
        _ensure_campaign(s, campaign_id)
        s.execute(
            CampaignAudienceInclude.__table__.delete().where(
                CampaignAudienceInclude.campaign_id == campaign_id
            )
        )
        s.execute(
            CampaignAudienceExclude.__table__.delete().where(
                CampaignAudienceExclude.campaign_id == campaign_id
            )
        )
        audience, summary = compute_audience(s, campaign_id)
    return {"summary": summary, "audience": audience}
