from __future__ import annotations

import os
from fastapi import FastAPI
from pathlib import Path

from logging_config import configure_logging
from db import init_engine
from seed_postgres import should_seed_from_env, seed_if_empty
from auth import bootstrap_admin_if_needed, load_auth_config

from routes.unsubscribe import router as unsubscribe_router
from fastapi.middleware.cors import CORSMiddleware
from middleware import CsrfMiddleware, RequestIdMiddleware

from routes.agent import router as agent_router
from routes.audience import router as audience_router
from routes.campaigns import router as campaigns_router
from routes.contacts import router as contacts_router
from routes.sms import router as sms_router
from routes.auth import router as auth_router


def _read_version() -> str:
    try:
        version_path = Path(__file__).resolve().parents[1] / "VERSION"
        return version_path.read_text(encoding="utf-8").strip() or "0.0.0"
    except Exception:
        return "0.0.0"


app = FastAPI(title="Agentic Marketing Campaigner", version=_read_version())

configure_logging()

app.include_router(unsubscribe_router)


@app.on_event("startup")
def _startup() -> None:
    # Ensure engine is initialized early.
    init_engine()
    cfg = load_auth_config()
    bootstrap_admin_if_needed(cfg)
    if should_seed_from_env():
        seed_if_empty()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        o.strip()
        for o in os.getenv(
            "FRONTEND_ORIGIN",
            "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173",
        ).split(",")
        if o.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(CsrfMiddleware)
app.add_middleware(RequestIdMiddleware)

app.include_router(auth_router)
app.include_router(contacts_router)
app.include_router(campaigns_router)
app.include_router(audience_router)
app.include_router(agent_router)
app.include_router(sms_router)


@app.get("/api/health")
def health() -> dict:
    from sqlalchemy import text
    from db import get_engine

    try:
        with get_engine().connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as e:
        return {"ok": False, "error": str(e)}

    return {"ok": True}
