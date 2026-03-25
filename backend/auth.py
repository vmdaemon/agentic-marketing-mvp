from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import Depends, HTTPException, Request, Response
from passlib.context import CryptContext
from sqlalchemy import select

from db import session_scope
from orm import User
from request_context import user_id_ctx


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@dataclass(frozen=True)
class AuthConfig:
    session_secret: bytes
    session_ttl: timedelta
    cookie_name: str
    csrf_cookie_name: str
    csrf_header_name: str
    admin_email: str
    admin_password: str
    is_local_dev: bool


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def load_auth_config() -> AuthConfig:
    secret = os.getenv("SESSION_SECRET", "").strip()
    if not secret:
        raise RuntimeError("SESSION_SECRET is required")

    admin_email = os.getenv("ADMIN_EMAIL", "").strip().lower()
    admin_password = os.getenv("ADMIN_PASSWORD", "").strip()
    if not admin_email or not admin_password:
        raise RuntimeError("ADMIN_EMAIL and ADMIN_PASSWORD are required")

    ttl_minutes = int(os.getenv("SESSION_TTL_MINUTES", "720"))
    env = os.getenv("ENV", "").strip().lower()
    is_local_dev = env in ("", "local", "dev", "development")

    return AuthConfig(
        session_secret=secret.encode("utf-8"),
        session_ttl=timedelta(minutes=ttl_minutes),
        cookie_name=os.getenv("SESSION_COOKIE_NAME", "lp_session"),
        csrf_cookie_name=os.getenv("CSRF_COOKIE_NAME", "lp_csrf"),
        csrf_header_name=os.getenv("CSRF_HEADER_NAME", "x-csrf-token"),
        admin_email=admin_email,
        admin_password=admin_password,
        is_local_dev=is_local_dev,
    )


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return pwd_context.verify(password, password_hash)


def _b64url(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode("utf-8").rstrip("=")


def _b64url_decode(s: str) -> bytes:
    pad = "=" * (-len(s) % 4)
    return base64.urlsafe_b64decode(s + pad)


def _sign(cfg: AuthConfig, payload: bytes) -> bytes:
    return hmac.new(cfg.session_secret, payload, hashlib.sha256).digest()


def _encode_session(cfg: AuthConfig, user_id: int, expires_at: datetime) -> str:
    exp = int(expires_at.timestamp())
    payload = f"{user_id}:{exp}".encode("utf-8")
    sig = _sign(cfg, payload)
    return f"{_b64url(payload)}.{_b64url(sig)}"


def _decode_session(cfg: AuthConfig, token: str) -> tuple[int, datetime]:
    try:
        payload_b64, sig_b64 = token.split(".", 1)
        payload = _b64url_decode(payload_b64)
        sig = _b64url_decode(sig_b64)
    except Exception as e:
        raise ValueError("invalid session token") from e

    expected = _sign(cfg, payload)
    if not hmac.compare_digest(sig, expected):
        raise ValueError("invalid session signature")

    raw = payload.decode("utf-8")
    user_id_str, exp_str = raw.split(":", 1)
    user_id = int(user_id_str)
    exp = datetime.fromtimestamp(int(exp_str), tz=timezone.utc)
    return user_id, exp


def set_session_cookie(resp: Response, cfg: AuthConfig, user_id: int) -> None:
    now = _utcnow()
    expires_at = now + cfg.session_ttl
    token = _encode_session(cfg, user_id=user_id, expires_at=expires_at)

    # For local dev on http://localhost, Secure cookies won't be stored.
    secure = not cfg.is_local_dev
    resp.set_cookie(
        key=cfg.cookie_name,
        value=token,
        httponly=True,
        secure=secure,
        samesite="lax",
        path="/",
        max_age=int(cfg.session_ttl.total_seconds()),
    )

    # Double-submit CSRF cookie (readable by JS).
    csrf_token = secrets.token_urlsafe(32)
    resp.set_cookie(
        key=cfg.csrf_cookie_name,
        value=csrf_token,
        httponly=False,
        secure=secure,
        samesite="lax",
        path="/",
        max_age=int(cfg.session_ttl.total_seconds()),
    )


def clear_session_cookie(resp: Response, cfg: AuthConfig) -> None:
    resp.delete_cookie(key=cfg.cookie_name, path="/")
    resp.delete_cookie(key=cfg.csrf_cookie_name, path="/")


def require_csrf(request: Request, cfg: AuthConfig) -> None:
    # Only enforce when a session cookie is present.
    if not request.cookies.get(cfg.cookie_name):
        return

    csrf_cookie = request.cookies.get(cfg.csrf_cookie_name, "")
    if not csrf_cookie:
        # If CSRF cookie isn't sent due to path/domain quirks, allow the token to be
        # provided via header (still binds to the authenticated session by virtue of
        # requiring the session cookie).
        csrf_cookie = request.headers.get("X-CSRF-Token", "")
    csrf_header = request.headers.get(cfg.csrf_header_name, "")
    if not csrf_header:
        # Allow common variant used by tooling/scripts.
        csrf_header = request.headers.get("X-CSRF-Token", "")
    if not csrf_cookie or not csrf_header or csrf_cookie != csrf_header:
        raise HTTPException(status_code=403, detail="CSRF token missing or invalid")


def bootstrap_admin_if_needed(cfg: AuthConfig) -> None:
    # If migrations haven't been run yet (e.g., fresh Postgres), don't hard-fail startup.
    try:
        with session_scope() as session:
            existing = session.execute(
                select(User).where(User.email == cfg.admin_email)
            ).scalar_one_or_none()
            if existing is not None:
                return

            user = User(
                email=cfg.admin_email,
                password_hash=hash_password(cfg.admin_password),
                role="admin",
                is_active=True,
                created_at=_utcnow(),
                last_login_at=None,
            )
            session.add(user)
    except Exception:
        return


def get_current_user(request: Request) -> User:
    cfg = load_auth_config()
    token = request.cookies.get(cfg.cookie_name, "")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        user_id, exp = _decode_session(cfg, token)
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid session")

    if _utcnow() >= exp:
        raise HTTPException(status_code=401, detail="Session expired")

    with session_scope() as session:
        user = session.get(User, user_id)
        if user is None or not user.is_active:
            raise HTTPException(status_code=401, detail="Not authenticated")
        # Touch scalar fields to avoid refresh after expunge.
        _ = user.id
        _ = user.email
        _ = user.role
        _ = user.is_active
        # Detach a stable copy so downstream dependencies don't trigger refresh.
        session.expunge(user)
        return user


def _set_user_id_ctx(user: User = Depends(get_current_user)) -> User:
    # get_current_user ensures id is loaded while session was open.
    user_id_ctx.set(int(getattr(user, "id")))
    return user


__all__ = [
    "CurrentUser",
    "get_current_user",
    "_set_user_id_ctx",
    "load_auth_config",
    "set_session_cookie",
    "clear_session_cookie",
    "require_csrf",
    "verify_password",
]


CurrentUser = Annotated[User, Depends(_set_user_id_ctx)]
