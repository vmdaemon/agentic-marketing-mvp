from __future__ import annotations

import hmac
import hashlib
from datetime import datetime
from typing import Literal
from urllib.parse import urlencode

from fastapi import APIRouter, HTTPException, Request

from database import get_conn
from sms_service import normalize_phone
from settings import settings


router = APIRouter(prefix="/api/sms", tags=["sms"])


def _twilio_signature_valid(request: Request, *, auth_token: str) -> bool:
    # Twilio signs the full URL + POST params (sorted) with auth token.
    # Minimal implementation based on Twilio docs.
    signature = request.headers.get("X-Twilio-Signature")
    if not signature:
        return False

    url = str(request.url)
    form = getattr(request.state, "_cached_form", None)
    if form is None:
        return False
    params = dict(form)
    data = url + urlencode(sorted(params.items()), doseq=True)
    mac = hmac.new(
        auth_token.encode("utf-8"), data.encode("utf-8"), hashlib.sha1
    ).digest()
    expected = _b64(mac)
    return hmac.compare_digest(signature, expected)


def _b64(raw: bytes) -> str:
    import base64

    return base64.b64encode(raw).decode("utf-8")


@router.get("/logs")
def list_sms_logs(
    status: str | None = None,
    provider: str | None = None,
    limit: int = 200,
) -> list[dict]:
    limit = max(1, min(int(limit or 200), 500))
    clauses: list[str] = []
    params: list[object] = []

    if status:
        clauses.append("m.status = ?")
        params.append(status)
    if provider:
        clauses.append("m.provider = ?")
        params.append(provider)

    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    query = f"""
        SELECT
          m.*, c.name AS contact_name
        FROM sms_messages m
        JOIN contacts c ON c.id = m.contact_id
        {where}
        ORDER BY m.created_at DESC
        LIMIT ?
    """
    params.append(limit)

    with get_conn() as conn:
        rows = conn.execute(query, tuple(params)).fetchall()
    out: list[dict] = []
    for r in rows:
        out.append(
            {
                "id": r["id"],
                "campaign_id": r["campaign_id"],
                "contact_id": r["contact_id"],
                "contact_name": r["contact_name"],
                "provider": r["provider"],
                "to_phone": r["to_phone"],
                "from_phone": r["from_phone"],
                "body": r["body"],
                "status": r["status"],
                "error_code": r["error_code"],
                "error_message": r["error_message"],
                "provider_message_id": r["provider_message_id"],
                "quota_remaining": r["quota_remaining"],
                "created_at": r["created_at"],
                "updated_at": r["updated_at"],
                "delivered_at": r["delivered_at"],
            }
        )
    return out


@router.post("/twilio/inbound")
async def twilio_inbound(request: Request) -> dict:
    try:
        form = await request.form()
    except Exception:
        # Allow simple JSON smoke checks / non-form callers.
        form = {}
    request.state._cached_form = form
    token = settings.twilio_webhook_auth_token or settings.twilio_auth_token
    if not token:
        # Not configured in most local dev environments.
        return {"ok": True, "skipped": True, "reason": "twilio_not_configured"}
    if not _twilio_signature_valid(request, auth_token=token):
        raise HTTPException(status_code=403, detail="Invalid Twilio signature")

    from_phone = normalize_phone(str(form.get("From") or ""))
    body = str(form.get("Body") or "").strip()
    keyword = body.upper().strip()

    action: Literal["stop", "start", "help", "other"]
    if keyword in {"STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT"}:
        action = "stop"
    elif keyword in {"START", "UNSTOP", "YES"}:
        action = "start"
    elif keyword == "HELP":
        action = "help"
    else:
        action = "other"

    with get_conn() as conn:
        row = conn.execute(
            "SELECT id, sms_opted_out FROM contacts WHERE phone = ?", (from_phone,)
        ).fetchone()
        if row and action in {"stop", "start"}:
            opted_out = 1 if action == "stop" else 0
            conn.execute(
                """
                UPDATE contacts
                SET sms_opted_out = ?, sms_opted_out_at = ?, sms_opt_out_source = ?
                WHERE id = ?
                """,
                (opted_out, datetime.utcnow().isoformat(), "twilio", row["id"]),
            )

    return {"ok": True, "action": action}


@router.post("/twilio/status")
async def twilio_status(request: Request) -> dict:
    try:
        form = await request.form()
    except Exception:
        # Allow simple JSON smoke checks / non-form callers.
        form = {}
    request.state._cached_form = form
    token = settings.twilio_webhook_auth_token or settings.twilio_auth_token
    if not token:
        # Not configured in most local dev environments.
        return {"ok": True, "skipped": True, "reason": "twilio_not_configured"}
    if not _twilio_signature_valid(request, auth_token=token):
        raise HTTPException(status_code=403, detail="Invalid Twilio signature")

    sid = str(form.get("MessageSid") or "")
    status = str(form.get("MessageStatus") or "").lower()
    delivered_at = datetime.utcnow().isoformat() if status == "delivered" else None

    if not sid:
        return {"ok": True}

    with get_conn() as conn:
        row = conn.execute(
            "SELECT id, status FROM sms_messages WHERE provider_message_id = ?", (sid,)
        ).fetchone()
        if not row:
            return {"ok": True}
        # Only advance states; don't regress.
        existing = str(row["status"])
        next_status = existing
        if status in {"queued", "sent", "delivered", "undelivered", "failed"}:
            next_status = status
        conn.execute(
            """
            UPDATE sms_messages
            SET status = ?, delivered_at = COALESCE(delivered_at, ?), updated_at = ?
            WHERE id = ?
            """,
            (next_status, delivered_at, datetime.utcnow().isoformat(), row["id"]),
        )

    return {"ok": True}
