from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routes.agent import router as agent_router
from routes.audience import router as audience_router
from routes.campaigns import router as campaigns_router
from routes.contacts import router as contacts_router
from routes.sms import router as sms_router


app = FastAPI(title="Agentic Marketing Campaigner", version="0.1.0")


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
