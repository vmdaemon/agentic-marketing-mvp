from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select, update

from db import session_scope
from orm import Contact
from unsubscribe import parse_unsubscribe_token


router = APIRouter(prefix="/api", tags=["unsubscribe"])


@router.get("/unsubscribe")
def unsubscribe(token: str = Query(...)) -> dict:
    try:
        parsed = parse_unsubscribe_token(token)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    with session_scope() as s:
        exists = s.execute(
            select(Contact.id).where(Contact.id == parsed.contact_id)
        ).first()
        if not exists:
            raise HTTPException(status_code=404, detail="Contact not found")

        s.execute(
            update(Contact)
            .where(Contact.id == parsed.contact_id)
            .values(
                email_opted_out=True,
                email_opted_out_at=datetime.now(timezone.utc),
                email_opt_out_source="unsubscribe_link",
            )
        )

    return {"ok": True}
