from __future__ import annotations

import hashlib
import hmac
from datetime import datetime, timezone
from typing import Literal
from urllib.parse import urlencode

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

from auth import _set_user_id_ctx
from db import session_scope
from orm import Contact, SmsMessage
from settings import settings
from sms_service import normalize_phone


router = APIRouter(
    prefix="/api/sms",
    tags=["sms"],
    dependencies=[Depends(_set_user_id_ctx)],
)


def _b64(raw: bytes) -> str:
    import base64

    return base64.b64encode(raw).decode("utf-8")


def _twilio_signature_valid(request: Request, *, auth_token: str) -> bool:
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


@router.get("/logs")
def list_sms_logs(
    status: str | None = None,
    provider: str | None = None,
    limit: int = 200,
) -> list[dict]:
    limit = max(1, min(int(limit or 200), 500))

    with session_scope() as s:
        q = select(SmsMessage, Contact.name).join(
            Contact, Contact.id == SmsMessage.contact_id
        )
        if status:
            q = q.where(SmsMessage.status == status)
        if provider:
            q = q.where(SmsMessage.provider == provider)
        q = q.order_by(SmsMessage.created_at.desc()).limit(limit)
        rows = s.execute(q).all()

    out: list[dict] = []
    for m, contact_name in rows:
        out.append(
            {
                "id": m.id,
                "campaign_id": m.campaign_id,
                "contact_id": m.contact_id,
                "contact_name": contact_name,
                "provider": m.provider,
                "to_phone": m.to_phone,
                "from_phone": m.from_phone,
                "body": m.body,
                "status": m.status,
                "error_code": m.error_code,
                "error_message": m.error_message,
                "provider_message_id": m.provider_message_id,
                "quota_remaining": m.quota_remaining,
                "created_at": m.created_at.isoformat() if m.created_at else None,
                "updated_at": m.updated_at.isoformat() if m.updated_at else None,
                "delivered_at": m.delivered_at.isoformat() if m.delivered_at else None,
            }
        )
    return out


@router.post("/twilio/inbound")
async def twilio_inbound(request: Request) -> dict:
    try:
        form = await request.form()
    except Exception:
        form = {}
    request.state._cached_form = form
    token = settings.twilio_webhook_auth_token or settings.twilio_auth_token
    if not token:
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

    if action not in {"stop", "start"}:
        return {"ok": True, "action": action}

    with session_scope() as s:
        row = s.execute(
            select(Contact).where(Contact.phone == from_phone)
        ).scalar_one_or_none()
        if row is None:
            return {"ok": True, "action": action}
        row.sms_opted_out = action == "stop"
        row.sms_opted_out_at = datetime.now(timezone.utc)
        row.sms_opt_out_source = "twilio"

    return {"ok": True, "action": action}


@router.post("/twilio/status")
async def twilio_status(request: Request) -> dict:
    try:
        form = await request.form()
    except Exception:
        form = {}
    request.state._cached_form = form
    token = settings.twilio_webhook_auth_token or settings.twilio_auth_token
    if not token:
        return {"ok": True, "skipped": True, "reason": "twilio_not_configured"}
    if not _twilio_signature_valid(request, auth_token=token):
        raise HTTPException(status_code=403, detail="Invalid Twilio signature")

    sid = str(form.get("MessageSid") or "")
    status = str(form.get("MessageStatus") or "").lower()
    delivered_at = datetime.now(timezone.utc) if status == "delivered" else None
    if not sid:
        return {"ok": True}

    with session_scope() as s:
        row = s.execute(
            select(SmsMessage).where(SmsMessage.provider_message_id == sid)
        ).scalar_one_or_none()
        if row is None:
            return {"ok": True}
        row.status = (
            status
            if status in {"queued", "sent", "delivered", "undelivered", "failed"}
            else row.status
        )
        if delivered_at and row.delivered_at is None:
            row.delivered_at = delivered_at
        row.updated_at = datetime.now(timezone.utc)

    return {"ok": True}
