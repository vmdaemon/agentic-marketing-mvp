from __future__ import annotations

from dataclasses import asdict

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel
from sqlalchemy import select

from auth import (
    CurrentUser,
    clear_session_cookie,
    load_auth_config,
    require_csrf,
    set_session_cookie,
    verify_password,
)
from db import session_scope
from orm import User
from audit import AuditEvent, write_audit_log


router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/login")
def login(payload: LoginRequest, resp: Response) -> dict:
    cfg = load_auth_config()

    email = payload.email.strip().lower()
    password = payload.password
    try:
        with session_scope() as session:
            user = session.execute(
                select(User).where(User.email == email)
            ).scalar_one_or_none()
            if user is None or not user.is_active:
                raise HTTPException(status_code=401, detail="Invalid credentials")
            if not verify_password(password, user.password_hash):
                raise HTTPException(status_code=401, detail="Invalid credentials")

            set_session_cookie(resp, cfg, user_id=user.id)
            write_audit_log(
                None, AuditEvent(action="auth.login", actor_user_id=user.id)
            )
            return {"ok": True}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Auth database not ready. Run migrations (alembic upgrade head).",
        )


@router.post("/logout")
def logout(request: Request, resp: Response) -> dict:
    cfg = load_auth_config()
    require_csrf(request, cfg)
    clear_session_cookie(resp, cfg)
    # best-effort (session may be invalid)
    try:
        from auth import get_current_user

        u = get_current_user(request)
        write_audit_log(request, AuditEvent(action="auth.logout", actor_user_id=u.id))
    except Exception:
        write_audit_log(request, AuditEvent(action="auth.logout"))
    return {"ok": True}


@router.get("/me")
def me(user: CurrentUser) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "role": user.role,
        "is_active": user.is_active,
        "created_at": user.created_at,
        "last_login_at": user.last_login_at,
    }


@router.get("/config")
def auth_config() -> dict:
    cfg = load_auth_config()
    # Expose header/cookie names for frontend (no secrets).
    return {
        "csrf_cookie_name": cfg.csrf_cookie_name,
        "csrf_header_name": cfg.csrf_header_name,
    }
