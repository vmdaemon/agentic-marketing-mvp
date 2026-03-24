from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Literal

import requests

from settings import settings


SmsStatus = Literal[
    "queued",
    "sent",
    "delivered",
    "undelivered",
    "failed",
    "blocked",
    "mock_sent",
]


@dataclass(frozen=True)
class SmsReceipt:
    success: bool
    provider: Literal["textbelt", "twilio", "mock"]
    status: SmsStatus
    message_id: str
    quota_remaining: int | None = None
    delivered_at: str | None = None
    error_code: str | None = None
    error_message: str | None = None


def utcnow_dt() -> datetime:
    return datetime.now(timezone.utc)


def normalize_phone(phone: str) -> str:
    """Best-effort phone normalization.

    This implementation keeps it simple and aims for '+<digits>' E.164-like format.
    """
    raw = (phone or "").strip()
    if not raw:
        return ""
    keep = []
    for ch in raw:
        if ch.isdigit():
            keep.append(ch)
    digits = "".join(keep)
    if raw.startswith("+"):
        return f"+{digits}" if digits else ""
    # Assume US country code if 10 digits
    if len(digits) == 10:
        return f"+1{digits}"
    if digits:
        return f"+{digits}"
    return ""


def ensure_opt_out_suffix(message: str) -> str:
    suffix = "Reply STOP to unsubscribe"
    body = (message or "").strip()
    if not body:
        return suffix
    if suffix.lower() in body.lower():
        return body
    if body.endswith("."):
        return f"{body} {suffix}"
    return f"{body}. {suffix}"


class SMSService:
    def __init__(self) -> None:
        self._twilio_client = None

    def _twilio_configured(self) -> bool:
        return bool(
            settings.twilio_account_sid
            and settings.twilio_auth_token
            and settings.twilio_from_number
        )

    def send(self, to_phone: str, message: str, *, mode: str = "auto") -> SmsReceipt:
        normalized_to = normalize_phone(to_phone)
        if not normalized_to:
            return SmsReceipt(
                success=False,
                provider="mock",
                status="failed",
                message_id=str(uuid.uuid4()),
                error_code="invalid_phone",
                error_message="Missing or invalid destination phone",
            )

        effective_mode = (mode or "auto").lower()
        test_phone = normalize_phone(settings.sms_test_phone or "")
        body = ensure_opt_out_suffix(message)

        if effective_mode == "test" or (test_phone and normalized_to == test_phone):
            return self.send_textbelt(normalized_to, body)

        if self._twilio_configured() and effective_mode == "real":
            return self.send_twilio(normalized_to, body)

        if effective_mode == "mock":
            return self.send_mock(normalized_to, body)

        # auto
        provider = (settings.sms_provider or "mock").lower()
        if provider == "twilio" and self._twilio_configured():
            return self.send_twilio(normalized_to, body)
        if provider == "textbelt":
            return self.send_textbelt(normalized_to, body)
        return self.send_mock(normalized_to, body)

    def send_textbelt(self, phone: str, message: str) -> SmsReceipt:
        key = settings.textbelt_key or "textbelt"
        endpoint = settings.textbelt_endpoint or "https://textbelt.com/text"
        try:
            resp = requests.post(
                endpoint,
                data={
                    "phone": phone,
                    "message": message,
                    "key": key,
                },
                timeout=15,
            )
            payload = resp.json() if resp.content else {}
        except Exception as exc:  # pragma: no cover
            return SmsReceipt(
                success=False,
                provider="textbelt",
                status="failed",
                message_id=str(uuid.uuid4()),
                error_code="textbelt_error",
                error_message=str(exc),
            )

        success = bool(payload.get("success"))
        quota = payload.get("quotaRemaining")
        quota_remaining = (
            int(quota)
            if isinstance(quota, int) or (isinstance(quota, str) and quota.isdigit())
            else None
        )
        text_id = payload.get("textId")
        message_id = str(text_id) if text_id else str(uuid.uuid4())

        if success:
            return SmsReceipt(
                success=True,
                provider="textbelt",
                status="sent",
                message_id=message_id,
                quota_remaining=quota_remaining,
            )

        return SmsReceipt(
            success=False,
            provider="textbelt",
            status="failed",
            message_id=message_id,
            quota_remaining=quota_remaining,
            error_code=str(payload.get("error") or "textbelt_failed"),
            error_message=str(payload.get("message") or "Textbelt send failed"),
        )

    def send_twilio(self, phone: str, message: str) -> SmsReceipt:
        try:
            from twilio.rest import Client
        except Exception as exc:  # pragma: no cover
            return SmsReceipt(
                success=False,
                provider="twilio",
                status="failed",
                message_id=str(uuid.uuid4()),
                error_code="twilio_missing",
                error_message=str(exc),
            )

        if self._twilio_client is None:
            self._twilio_client = Client(
                settings.twilio_account_sid, settings.twilio_auth_token
            )

        try:
            msg = self._twilio_client.messages.create(
                to=phone,
                from_=settings.twilio_from_number,
                body=message,
            )
        except Exception as exc:  # pragma: no cover
            return SmsReceipt(
                success=False,
                provider="twilio",
                status="failed",
                message_id=str(uuid.uuid4()),
                error_code="twilio_error",
                error_message=str(exc),
            )

        sid = getattr(msg, "sid", None)
        return SmsReceipt(
            success=True,
            provider="twilio",
            status="queued",
            message_id=str(sid) if sid else str(uuid.uuid4()),
        )

    def send_mock(self, phone: str, message: str) -> SmsReceipt:
        delivered_at = (utcnow_dt() + timedelta(seconds=5)).isoformat()
        return SmsReceipt(
            success=True,
            provider="mock",
            status="mock_sent",
            message_id=str(uuid.uuid4()),
            delivered_at=delivered_at,
        )
