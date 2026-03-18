from __future__ import annotations

import random
import sqlite3
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path


DB_PATH = Path(__file__).resolve().parent / "app.db"


def utcnow() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS contacts (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              email TEXT NOT NULL UNIQUE,
              phone TEXT,
              tags TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS campaigns (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              goal TEXT NOT NULL,
              segment TEXT NOT NULL,
              email_subject TEXT NOT NULL,
              email_body TEXT NOT NULL,
              sms_body TEXT NOT NULL,
              scheduled_at TEXT,
              status TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS campaign_analytics (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              campaign_id INTEGER NOT NULL,
              open_rate REAL NOT NULL,
              click_rate REAL NOT NULL,
              unsubscribe_rate REAL NOT NULL,
              sms_delivery_rate REAL NOT NULL,
              created_at TEXT NOT NULL,
              FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS agent_activity_log (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              campaign_id INTEGER,
              message TEXT NOT NULL,
              created_at TEXT NOT NULL,
              FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL
            );
            """
        )

    seed_contacts_if_empty()


def seed_contacts_if_empty() -> None:
    with get_conn() as conn:
        existing = conn.execute("SELECT COUNT(*) as c FROM contacts").fetchone()["c"]
        if existing and int(existing) > 0:
            return

        contacts = _fake_contacts()
        conn.executemany(
            "INSERT INTO contacts (name, email, phone, tags, created_at) VALUES (?, ?, ?, ?, ?)",
            [(c.name, c.email, c.phone, ",".join(c.tags), utcnow()) for c in contacts],
        )


@dataclass(frozen=True)
class _SeedContact:
    name: str
    email: str
    phone: str
    tags: list[str]


def _fake_contacts() -> list[_SeedContact]:
    ecommerce = [
        ("Ava Chen", "ava.chen@shopnest.co"),
        ("Marcus Reed", "marcus.reed@cartcraft.io"),
        ("Sofia Patel", "sofia.patel@trendloom.com"),
        ("Ethan Brooks", "ethan.brooks@bundlebay.co"),
        ("Lina Alvarez", "lina.alvarez@brightbasket.com"),
        ("Noah Kim", "noah.kim@checkoutcharm.io"),
        ("Priya Nair", "priya.nair@shipshine.co"),
    ]
    saas = [
        ("Jordan Miles", "jordan.miles@cloudfuse.app"),
        ("Maya Singh", "maya.singh@pipelinehq.io"),
        ("Oliver Grant", "oliver.grant@metricsmint.com"),
        ("Zoe Park", "zoe.park@tasktide.io"),
        ("Henry Wallace", "henry.wallace@securestack.dev"),
        ("Nina Rossi", "nina.rossi@supportspring.io"),
        ("Samir Khan", "samir.khan@billingbeam.com"),
    ]
    local = [
        ("Tanya Lopez", "tanya@lopezbakery.com"),
        ("Chris Nguyen", "chris@nguyenplumbing.com"),
        ("Fatima El-Amin", "fatima@eastsideyoga.studio"),
        ("Ben Carter", "ben@carterautocare.com"),
        ("Elena Novak", "elena@novakdental.com"),
        ("Derek Jones", "derek@joneslandscaping.com"),
    ]

    def phone() -> str:
        return f"+1-415-{random.randint(200, 999)}-{random.randint(1000, 9999)}"

    out: list[_SeedContact] = []
    for name, email in ecommerce[:7]:
        out.append(
            _SeedContact(name=name, email=email, phone=phone(), tags=["ecommerce"])
        )
    for name, email in saas[:7]:
        out.append(_SeedContact(name=name, email=email, phone=phone(), tags=["saas"]))
    for name, email in local[:6]:
        out.append(
            _SeedContact(name=name, email=email, phone=phone(), tags=["local_business"])
        )
    return out
