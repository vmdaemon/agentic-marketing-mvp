from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class UnsubscribeToken:
    contact_id: int


def _secret() -> bytes:
    # Must be stable across restarts in real deployments.
    value = os.getenv("UNSUBSCRIBE_SECRET", "").strip()
    if not value:
        # Safe default for local dev; in prod set UNSUBSCRIBE_SECRET.
        value = "dev-only-secret"
    return value.encode("utf-8")


def make_unsubscribe_token(contact_id: int) -> str:
    payload = {"contact_id": int(contact_id)}
    raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    sig = hmac.new(_secret(), raw, hashlib.sha256).digest()
    blob = base64.urlsafe_b64encode(raw).decode("utf-8").rstrip("=")
    mac = base64.urlsafe_b64encode(sig).decode("utf-8").rstrip("=")
    return f"{blob}.{mac}"


def parse_unsubscribe_token(token: str) -> UnsubscribeToken:
    try:
        blob, mac = token.split(".", 1)
        raw = base64.urlsafe_b64decode(blob + "==")
        sig = base64.urlsafe_b64decode(mac + "==")
    except Exception as e:
        raise ValueError("Invalid token format") from e

    expected = hmac.new(_secret(), raw, hashlib.sha256).digest()
    if not hmac.compare_digest(sig, expected):
        raise ValueError("Invalid token signature")

    payload = json.loads(raw.decode("utf-8"))
    return UnsubscribeToken(contact_id=int(payload["contact_id"]))
