from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select

from auth import _set_user_id_ctx
from db import session_scope
from models import ContactCreate, ContactOut, ContactUpdate
from orm import Contact
from audit import AuditEvent, write_audit_log
from fastapi import Request


router = APIRouter(
    prefix="/api/contacts",
    tags=["contacts"],
    dependencies=[Depends(_set_user_id_ctx)],
)


def _split_tags(raw: str) -> list[str]:
    return [t for t in (raw or "").split(",") if t]


@router.get("", response_model=list[ContactOut])
def list_contacts(tag: str | None = None) -> list[ContactOut]:
    with session_scope() as s:
        q = select(Contact).order_by(Contact.created_at.desc())
        if tag:
            # tags stored as CSV for now
            q = q.where(Contact.tags.like(f"%{tag}%"))
        rows = s.execute(q).scalars().all()
        return [
            ContactOut(
                id=c.id,
                name=c.name,
                email=c.email,
                phone=c.phone,
                tags=_split_tags(c.tags),
                company=c.company,
                industry=c.industry,
                created_at=c.created_at,
                last_opened_at=c.last_opened_at,
                last_clicked_at=c.last_clicked_at,
                total_campaigns_received=c.total_campaigns_received,
                engagement_score=c.engagement_score,
            )
            for c in rows
        ]


@router.post("", response_model=ContactOut)
def create_contact(request: Request, payload: ContactCreate) -> ContactOut:
    now = datetime.now(timezone.utc)
    contact = Contact(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        tags=",".join(payload.tags),
        company=payload.company,
        industry=(payload.industry or "general"),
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
    )

    with session_scope() as s:
        try:
            s.add(contact)
            s.flush()
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

        write_audit_log(
            request,
            AuditEvent(
                action="contacts.create",
                target_type="contact",
                target_id=str(contact.id),
            ),
        )

        c = s.get(Contact, contact.id)
        assert c is not None
        return ContactOut(
            id=c.id,
            name=c.name,
            email=c.email,
            phone=c.phone,
            tags=_split_tags(c.tags),
            company=c.company,
            industry=c.industry,
            created_at=c.created_at,
            last_opened_at=c.last_opened_at,
            last_clicked_at=c.last_clicked_at,
            total_campaigns_received=c.total_campaigns_received,
            engagement_score=c.engagement_score,
        )


@router.get("/{contact_id}", response_model=ContactOut)
def get_contact(contact_id: int) -> ContactOut:
    with session_scope() as s:
        c = s.get(Contact, contact_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Contact not found")
        return ContactOut(
            id=c.id,
            name=c.name,
            email=c.email,
            phone=c.phone,
            tags=_split_tags(c.tags),
            company=c.company,
            industry=c.industry,
            created_at=c.created_at,
            last_opened_at=c.last_opened_at,
            last_clicked_at=c.last_clicked_at,
            total_campaigns_received=c.total_campaigns_received,
            engagement_score=c.engagement_score,
        )


@router.put("/{contact_id}", response_model=ContactOut)
def update_contact(
    request: Request, contact_id: int, payload: ContactUpdate
) -> ContactOut:
    with session_scope() as s:
        c = s.get(Contact, contact_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Contact not found")

        if payload.name is not None:
            c.name = payload.name
        if payload.email is not None:
            c.email = payload.email
        if payload.phone is not None:
            c.phone = payload.phone
        if payload.tags is not None:
            c.tags = ",".join(payload.tags)
        if payload.company is not None:
            c.company = payload.company
        if payload.industry is not None:
            c.industry = payload.industry

        try:
            s.flush()
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

        write_audit_log(
            request,
            AuditEvent(
                action="contacts.update",
                target_type="contact",
                target_id=str(contact_id),
            ),
        )

        return ContactOut(
            id=c.id,
            name=c.name,
            email=c.email,
            phone=c.phone,
            tags=_split_tags(c.tags),
            company=c.company,
            industry=c.industry,
            created_at=c.created_at,
            last_opened_at=c.last_opened_at,
            last_clicked_at=c.last_clicked_at,
            total_campaigns_received=c.total_campaigns_received,
            engagement_score=c.engagement_score,
        )


@router.delete("/{contact_id}")
def delete_contact(request: Request, contact_id: int) -> dict:
    with session_scope() as s:
        c = s.get(Contact, contact_id)
        if c is None:
            raise HTTPException(status_code=404, detail="Contact not found")
        s.delete(c)
        write_audit_log(
            request,
            AuditEvent(
                action="contacts.delete",
                target_type="contact",
                target_id=str(contact_id),
            ),
        )
    return {"ok": True}
