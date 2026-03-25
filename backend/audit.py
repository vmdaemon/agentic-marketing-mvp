from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timezone

from fastapi import Request

from db import session_scope
from orm import AuditLog
from request_context import user_id_ctx


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


@dataclass(frozen=True)
class AuditEvent:
    action: str
    target_type: str | None = None
    target_id: str | None = None
    actor_user_id: int | None = None
    metadata: dict | None = None


def write_audit_log(request: Request | None, event: AuditEvent) -> None:
    ip = None
    user_agent = None
    if request is not None:
        ip = request.client.host if request.client else None
        user_agent = request.headers.get("user-agent")

    actor_user_id = (
        event.actor_user_id if event.actor_user_id is not None else user_id_ctx.get()
    )

    if actor_user_id is None and request is not None:
        # Fallback: resolve from session cookie if request context wasn't set.
        try:
            from auth import get_current_user

            u = get_current_user(request)
            actor_user_id = int(u.id)
        except Exception:
            actor_user_id = None

    with session_scope() as s:
        s.add(
            AuditLog(
                actor_user_id=actor_user_id,
                action=event.action,
                target_type=event.target_type,
                target_id=event.target_id,
                metadata_json=json.dumps(event.metadata) if event.metadata else None,
                ip=ip,
                user_agent=user_agent,
                created_at=_utcnow(),
            )
        )
