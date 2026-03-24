from __future__ import annotations

from fastapi import FastAPI
from pathlib import Path

from db import init_engine
from seed_postgres import should_seed_from_env, seed_if_empty

from routes.unsubscribe import router as unsubscribe_router
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routes.agent import router as agent_router
from routes.audience import router as audience_router
from routes.campaigns import router as campaigns_router
from routes.contacts import router as contacts_router
from routes.sms import router as sms_router


def _read_version() -> str:
    try:
        version_path = Path(__file__).resolve().parents[1] / "VERSION"
        return version_path.read_text(encoding="utf-8").strip() or "0.0.0"
    except Exception:
        return "0.0.0"


app = FastAPI(title="Agentic Marketing Campaigner", version=_read_version())

app.include_router(unsubscribe_router)


@app.on_event("startup")
def _startup() -> None:
    # Ensure engine is initialized early.
    init_engine()
    if should_seed_from_env():
        seed_if_empty()


@app.on_event("startup")
def _startup() -> None:
    init_db()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(contacts_router)
app.include_router(campaigns_router)
app.include_router(audience_router)
app.include_router(agent_router)
app.include_router(sms_router)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}
