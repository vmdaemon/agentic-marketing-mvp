from __future__ import annotations

from fastapi import APIRouter, HTTPException

from database import get_conn, utcnow


router = APIRouter(prefix="/api/campaigns", tags=["audience"])


def _ensure_campaign(conn, campaign_id: int) -> None:
    row = conn.execute(
        "SELECT id FROM campaigns WHERE id = ?", (campaign_id,)
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Campaign not found")


def _ensure_contact(conn, contact_id: int) -> None:
    row = conn.execute("SELECT id FROM contacts WHERE id = ?", (contact_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Contact not found")


def compute_audience(conn, campaign_id: int) -> tuple[list[dict], dict]:
    campaign = conn.execute(
        "SELECT id, segment FROM campaigns WHERE id = ?", (campaign_id,)
    ).fetchone()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    segment = campaign["segment"]
    base = conn.execute(
        "SELECT id, name, email, phone, sms_opted_out FROM contacts WHERE tags LIKE ? ORDER BY name",
        (f"%{segment}%",),
    ).fetchall()
    base_ids = {int(r["id"]) for r in base}

    includes = conn.execute(
        """
        SELECT c.id, c.name, c.email, c.phone, c.sms_opted_out
        FROM campaign_audience_includes i
        JOIN contacts c ON c.id = i.contact_id
        WHERE i.campaign_id = ?
        ORDER BY c.name
        """,
        (campaign_id,),
    ).fetchall()
    include_ids = {int(r["id"]) for r in includes}

    excludes = conn.execute(
        """
        SELECT c.id, c.name, c.email, c.phone, c.sms_opted_out
        FROM campaign_audience_excludes e
        JOIN contacts c ON c.id = e.contact_id
        WHERE e.campaign_id = ?
        ORDER BY c.name
        """,
        (campaign_id,),
    ).fetchall()
    exclude_ids = {int(r["id"]) for r in excludes}

    final_ids = (base_ids | include_ids) - exclude_ids

    # fetch final contacts
    if final_ids:
        placeholders = ",".join(["?"] * len(final_ids))
        final = conn.execute(
            f"SELECT id, name, email, phone, sms_opted_out FROM contacts WHERE id IN ({placeholders}) ORDER BY name",
            tuple(final_ids),
        ).fetchall()
    else:
        final = []

    def row_to_dict(r):
        return {
            "id": r["id"],
            "name": r["name"],
            "email": r["email"],
            "phone": r["phone"],
            "sms_opted_out": int(r["sms_opted_out"] or 0),
        }

    payload = [row_to_dict(r) for r in final]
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
    with get_conn() as conn:
        audience, summary = compute_audience(conn, campaign_id)
    return {"summary": summary, "audience": audience}


@router.post("/{campaign_id}/audience/include")
def include_contact(campaign_id: int, payload: dict) -> dict:
    contact_id = int(payload.get("contact_id") or 0)
    if not contact_id:
        raise HTTPException(status_code=400, detail="contact_id required")
    with get_conn() as conn:
        _ensure_campaign(conn, campaign_id)
        _ensure_contact(conn, contact_id)
        conn.execute(
            "INSERT OR IGNORE INTO campaign_audience_includes (campaign_id, contact_id, created_at) VALUES (?, ?, ?)",
            (campaign_id, contact_id, utcnow()),
        )
        conn.execute(
            "DELETE FROM campaign_audience_excludes WHERE campaign_id = ? AND contact_id = ?",
            (campaign_id, contact_id),
        )
        audience, summary = compute_audience(conn, campaign_id)
    return {"summary": summary, "audience": audience}


@router.post("/{campaign_id}/audience/exclude")
def exclude_contact(campaign_id: int, payload: dict) -> dict:
    contact_id = int(payload.get("contact_id") or 0)
    if not contact_id:
        raise HTTPException(status_code=400, detail="contact_id required")
    with get_conn() as conn:
        _ensure_campaign(conn, campaign_id)
        _ensure_contact(conn, contact_id)
        conn.execute(
            "INSERT OR IGNORE INTO campaign_audience_excludes (campaign_id, contact_id, created_at) VALUES (?, ?, ?)",
            (campaign_id, contact_id, utcnow()),
        )
        conn.execute(
            "DELETE FROM campaign_audience_includes WHERE campaign_id = ? AND contact_id = ?",
            (campaign_id, contact_id),
        )
        audience, summary = compute_audience(conn, campaign_id)
    return {"summary": summary, "audience": audience}


@router.post("/{campaign_id}/audience/clear")
def clear_overrides(campaign_id: int) -> dict:
    with get_conn() as conn:
        _ensure_campaign(conn, campaign_id)
        conn.execute(
            "DELETE FROM campaign_audience_includes WHERE campaign_id = ?",
            (campaign_id,),
        )
        conn.execute(
            "DELETE FROM campaign_audience_excludes WHERE campaign_id = ?",
            (campaign_id,),
        )
        audience, summary = compute_audience(conn, campaign_id)
    return {"summary": summary, "audience": audience}
