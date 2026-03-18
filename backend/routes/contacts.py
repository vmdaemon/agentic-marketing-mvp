from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, HTTPException

from database import get_conn
from models import ContactCreate, ContactOut, ContactUpdate
from segmentation import update_contact_engagement


router = APIRouter(prefix="/api/contacts", tags=["contacts"])


def _row_to_contact(row) -> ContactOut:
    tags = [t for t in (row["tags"] or "").split(",") if t]
    last_opened = (
        datetime.fromisoformat(row["last_opened_at"]) if row["last_opened_at"] else None
    )
    last_clicked = (
        datetime.fromisoformat(row["last_clicked_at"]) if row["last_clicked_at"] else None
    )
    return ContactOut(
        id=row["id"],
        name=row["name"],
        email=row["email"],
        phone=row["phone"],
        tags=tags,
        company=row["company"],
        industry=row["industry"],
        created_at=datetime.fromisoformat(row["created_at"]),
        last_opened_at=last_opened,
        last_clicked_at=last_clicked,
        total_campaigns_received=row["total_campaigns_received"],
        engagement_score=row["engagement_score"],
    )


@router.get("", response_model=list[ContactOut])
def list_contacts(tag: str | None = None) -> list[ContactOut]:
    with get_conn() as conn:
        if tag:
            rows = conn.execute(
                "SELECT * FROM contacts WHERE tags LIKE ? ORDER BY created_at DESC",
                (f"%{tag}%",),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM contacts ORDER BY created_at DESC"
            ).fetchall()
    return [_row_to_contact(r) for r in rows]


@router.post("", response_model=ContactOut)
def create_contact(payload: ContactCreate) -> ContactOut:
    with get_conn() as conn:
        try:
            cur = conn.execute(
                """
                INSERT INTO contacts (
                  name, email, phone, tags, company, industry, created_at,
                  last_opened_at, last_clicked_at, total_campaigns_received, engagement_score
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.name,
                    payload.email,
                    payload.phone,
                    ",".join(payload.tags),
                    payload.company,
                    payload.industry or "general",
                    datetime.utcnow().isoformat(),
                    None,
                    None,
                    0,
                    0.0,
                ),
            )
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

        update_contact_engagement(conn, int(cur.lastrowid))

        row = conn.execute(
            "SELECT * FROM contacts WHERE id = ?", (cur.lastrowid,)
        ).fetchone()
    return _row_to_contact(row)


@router.get("/{contact_id}", response_model=ContactOut)
def get_contact(contact_id: int) -> ContactOut:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM contacts WHERE id = ?", (contact_id,)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Contact not found")
    return _row_to_contact(row)


@router.put("/{contact_id}", response_model=ContactOut)
def update_contact(contact_id: int, payload: ContactUpdate) -> ContactOut:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM contacts WHERE id = ?", (contact_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Contact not found")

        name = payload.name if payload.name is not None else row["name"]
        email = payload.email if payload.email is not None else row["email"]
        phone = payload.phone if payload.phone is not None else row["phone"]
        tags = ",".join(payload.tags) if payload.tags is not None else row["tags"]
        company = payload.company if payload.company is not None else row["company"]
        industry = payload.industry if payload.industry is not None else row["industry"]
        try:
            conn.execute(
                "UPDATE contacts SET name=?, email=?, phone=?, tags=?, company=?, industry=? WHERE id=?",
                (name, email, phone, tags, company, industry, contact_id),
            )
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

        updated = conn.execute(
            "SELECT * FROM contacts WHERE id = ?", (contact_id,)
        ).fetchone()
    return _row_to_contact(updated)


@router.delete("/{contact_id}")
def delete_contact(contact_id: int) -> dict:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT id FROM contacts WHERE id = ?", (contact_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Contact not found")
        conn.execute("DELETE FROM contacts WHERE id = ?", (contact_id,))
    return {"ok": True}
