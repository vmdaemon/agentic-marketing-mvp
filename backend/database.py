from __future__ import annotations

import random
import sqlite3
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

from segmentation import ensure_all_contacts_up_to_date, _determine_segment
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
              company TEXT,
              industry TEXT NOT NULL,
              created_at TEXT NOT NULL,
              last_opened_at TEXT,
              last_clicked_at TEXT,
              total_campaigns_received INTEGER NOT NULL DEFAULT 0,
              engagement_score REAL NOT NULL DEFAULT 0.0
            );

            CREATE TABLE IF NOT EXISTS campaigns (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              goal TEXT NOT NULL,
              segment TEXT NOT NULL,
              industry TEXT NOT NULL,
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
              sent_count INTEGER NOT NULL DEFAULT 0,
              opens_by_hour TEXT,
              top_clicked_link TEXT,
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
        _ensure_contact_columns(conn)
        _ensure_campaign_columns(conn)
        _ensure_analytics_columns(conn)
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS contact_engagement_events (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              contact_id INTEGER NOT NULL,
              campaign_id INTEGER,
              opened INTEGER NOT NULL DEFAULT 0,
              clicked INTEGER NOT NULL DEFAULT 0,
              sent_at TEXT NOT NULL,
              FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
              FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL
            );
            CREATE INDEX IF NOT EXISTS idx_contact_engagement_events_contact
              ON contact_engagement_events(contact_id, sent_at DESC);
            """
        )

    seed_data()
    _backfill_contact_defaults()


def _ensure_contact_columns(conn: sqlite3.Connection) -> None:
    """Ensure behavior-based engagement columns exist on the contacts table."""
    column_rows = conn.execute("PRAGMA table_info(contacts)").fetchall()
    existing = {row["name"] for row in column_rows}
    if "last_opened_at" not in existing:
        conn.execute("ALTER TABLE contacts ADD COLUMN last_opened_at TEXT")
    if "last_clicked_at" not in existing:
        conn.execute("ALTER TABLE contacts ADD COLUMN last_clicked_at TEXT")
    if "company" not in existing:
        conn.execute("ALTER TABLE contacts ADD COLUMN company TEXT")
    if "industry" not in existing:
        conn.execute("ALTER TABLE contacts ADD COLUMN industry TEXT NOT NULL DEFAULT 'general'")
    if "total_campaigns_received" not in existing:
        conn.execute(
            "ALTER TABLE contacts ADD COLUMN total_campaigns_received INTEGER NOT NULL DEFAULT 0"
        )
    if "engagement_score" not in existing:
        conn.execute(
            "ALTER TABLE contacts ADD COLUMN engagement_score REAL NOT NULL DEFAULT 0.0"
        )


def _backfill_contact_defaults() -> None:
    """Backfill default values for newly added contact fields."""
    with get_conn() as conn:
        conn.execute(
            """
            UPDATE contacts
            SET
              total_campaigns_received = COALESCE(total_campaigns_received, 0),
              engagement_score = COALESCE(engagement_score, 0.0),
              industry = COALESCE(industry, 'general')
            """
        )
        ensure_all_contacts_up_to_date(conn)


def _ensure_campaign_columns(conn: sqlite3.Connection) -> None:
    column_rows = conn.execute("PRAGMA table_info(campaigns)").fetchall()
    existing = {row["name"] for row in column_rows}
    if "industry" not in existing:
        conn.execute("ALTER TABLE campaigns ADD COLUMN industry TEXT NOT NULL DEFAULT 'general'")


def _ensure_analytics_columns(conn: sqlite3.Connection) -> None:
    column_rows = conn.execute("PRAGMA table_info(campaign_analytics)").fetchall()
    existing = {row["name"] for row in column_rows}
    if "sent_count" not in existing:
        conn.execute("ALTER TABLE campaign_analytics ADD COLUMN sent_count INTEGER NOT NULL DEFAULT 0")
    if "opens_by_hour" not in existing:
        conn.execute("ALTER TABLE campaign_analytics ADD COLUMN opens_by_hour TEXT")
    if "top_clicked_link" not in existing:
        conn.execute("ALTER TABLE campaign_analytics ADD COLUMN top_clicked_link TEXT")


def _contact(
    name: str,
    email: str,
    phone: str,
    tags: list[str],
    industry: str,
    created_at: str,
    last_opened_at: str | None,
    engagement_score: float,
    total_campaigns_received: int,
    last_clicked_at: str | None = None,
    company: str | None = None,
) -> dict:
    tag_set = ["champions", "engaged", "at_risk", "lost", "new"]
    dynamic_tags = [t for t in tags if t in tag_set]
    if not dynamic_tags:
        # ensure there is at least one dynamic tag based on engagement score
        created_dt = datetime.fromisoformat(created_at)
        if created_dt.tzinfo is None:
            created_dt = created_dt.replace(tzinfo=timezone.utc)
        last_open_dt = datetime.fromisoformat(last_opened_at) if last_opened_at else None
        if last_open_dt and last_open_dt.tzinfo is None:
            last_open_dt = last_open_dt.replace(tzinfo=timezone.utc)
        dynamic = _determine_segment(
            engagement_score,
            created_dt,
            last_open_dt,
            datetime.now(timezone.utc),
        )
        if dynamic:
            tags = tags + [dynamic]

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "tags": tags,
        "company": company,
        "industry": industry,
        "created_at": created_at,
        "last_opened_at": last_opened_at,
        "last_clicked_at": last_clicked_at,
        "total_campaigns_received": total_campaigns_received,
        "engagement_score": engagement_score,
    }


def _generate_opens_by_hour(total_opens: int) -> list[int]:
    if total_opens <= 0:
        return [0] * 24
    peaks = [8, 9, 10, 13, 14]
    secondary = [7, 11, 12, 15, 16, 20]
    hours = [0] * 24
    remaining = total_opens

    for hr in peaks:
        share = max(1, int(total_opens * 0.12))
        hours[hr] = share
        remaining -= share

    for hr in secondary:
        if remaining <= 0:
            break
        share = max(0, int(total_opens * 0.04))
        hours[hr] += share
        remaining -= share

    hr = 0
    while remaining > 0:
        hours[hr % 24] += 1
        remaining -= 1
        hr += 1
    return hours


def seed_data() -> None:
    """
    Populate the database with comprehensive demo data. Existing records are wiped so the
    environment always looks and feels production-grade for demos.
    """
    import json

    now = datetime.now(timezone.utc)
    seed_timestamp = now.isoformat()

    hotel_contacts = [
        _contact("James Whitmore", "james.whitmore@outlook.com", "+1-212-555-0142",
                 ["hotel_guest", "vip", "business_traveler", "champions"], "hotels",
                 "2024-09-15T10:15:00", "2026-03-10T08:40:00", 0.92, 14, "2026-03-09T08:05:00"),
        _contact("Priya Nair", "priya.nair@gmail.com", "+1-415-555-0198",
                 ["hotel_guest", "honeymoon", "loyalty_gold", "engaged"], "hotels",
                 "2025-01-20T14:22:00", "2026-02-28T09:30:00", 0.78, 8, "2026-02-27T09:18:00"),
        _contact("Robert Chen", "r.chen@corporateemail.com", "+1-312-555-0167",
                 ["hotel_guest", "business_traveler", "at_risk"], "hotels",
                 "2024-11-05T18:04:00", "2025-11-05T07:55:00", 0.35, 6, "2025-10-29T07:32:00"),
        _contact("Sofia Martinez", "sofia.m@yahoo.com", "+1-305-555-0123",
                 ["hotel_guest", "leisure", "lost"], "hotels",
                 "2024-10-03T11:40:00", "2025-07-20T10:05:00", 0.10, 3, None),
        _contact("David Okonkwo", "david.ok@gmail.com", "+1-713-555-0189",
                 ["hotel_guest", "loyalty_silver", "engaged"], "hotels",
                 "2024-12-12T09:12:00", "2026-03-01T08:20:00", 0.65, 11, "2026-02-24T08:45:00"),
        _contact("Elena Rossi", "elena.rossi@icloud.com", "+1-646-555-0181",
                 ["hotel_guest", "spa_retreat", "champions"], "hotels",
                 "2024-10-28T12:25:00", "2026-03-11T09:12:00", 0.9, 15, "2026-03-05T09:00:00"),
        _contact("Liam Gallagher", "liam.gallagher@travelmail.com", "+1-213-555-0194",
                 ["hotel_guest", "business_traveler", "engaged"], "hotels",
                 "2025-03-08T15:10:00", "2026-03-04T07:58:00", 0.66, 9, "2026-02-26T07:45:00"),
        _contact("Hannah Bishop", "h.bishop@gmail.com", "+1-704-555-0107",
                 ["hotel_guest", "wellness", "champions"], "hotels",
                 "2024-11-22T16:32:00", "2026-03-12T09:42:00", 0.84, 12, "2026-03-06T09:10:00"),
        _contact("Victor Alvarez", "victor.alvarez@outlook.com", "+1-210-555-0174",
                 ["hotel_guest", "loyalty_platinum", "champions"], "hotels",
                 "2024-09-30T08:50:00", "2026-03-13T10:12:00", 0.95, 18, "2026-03-06T09:55:00"),
        _contact("Amelia Brooks", "amelia.brooks@gmail.com", "+1-602-555-0199",
                 ["hotel_guest", "family_traveler", "engaged"], "hotels",
                 "2025-04-17T09:45:00", "2026-03-02T07:20:00", 0.59, 7, "2026-02-21T07:05:00"),
        _contact("Derrick Johnson", "derrick.johnson@business.org", "+1-404-555-0118",
                 ["hotel_guest", "conference", "at_risk"], "hotels",
                 "2024-12-04T13:18:00", "2025-12-14T08:40:00", 0.28, 5, "2025-11-30T08:15:00"),
        _contact("Mei Tanaka", "mei.tanaka@travel.jp", "+1-206-555-0182",
                 ["hotel_guest", "wellness", "engaged"], "hotels",
                 "2025-05-06T10:20:00", "2026-02-22T06:58:00", 0.61, 8, "2026-02-18T07:20:00"),
        _contact("Olivia Haddad", "olivia.haddad@yahoo.com", "+1-917-555-0148",
                 ["hotel_guest", "honeymoon", "champions"], "hotels",
                 "2024-11-18T18:42:00", "2026-03-09T09:05:00", 0.89, 13, "2026-03-01T09:30:00"),
        _contact("Mateo Herrera", "mateo.herrera@gmail.com", "+1-505-555-0186",
                 ["hotel_guest", "weekend_getaway", "engaged"], "hotels",
                 "2025-02-02T07:30:00", "2026-02-19T08:35:00", 0.63, 7, "2026-02-15T08:05:00"),
        _contact("Caroline Sutton", "caroline.sutton@icloud.com", "+1-312-555-0137",
                 ["hotel_guest", "loyalty_gold", "champions"], "hotels",
                 "2024-10-12T12:05:00", "2026-03-14T10:00:00", 0.93, 17, "2026-03-07T09:45:00"),
        _contact("Farah Amin", "farah.amin@gmail.com", "+1-718-555-0126",
                 ["hotel_guest", "spa_retreat", "engaged"], "hotels",
                 "2025-03-25T11:35:00", "2026-02-27T08:48:00", 0.58, 6, "2026-02-22T08:32:00"),
        _contact("Sean O'Leary", "sean.oleary@travelersmail.com", "+1-617-555-0195",
                 ["hotel_guest", "business_traveler", "lost"], "hotels",
                 "2024-09-27T09:08:00", "2025-08-18T07:12:00", 0.12, 4, None),
        _contact("Gabriela Duarte", "gabriela.duarte@gmail.com", "+1-503-555-0162",
                 ["hotel_guest", "leisure", "engaged"], "hotels",
                 "2025-01-12T16:42:00", "2026-02-25T09:02:00", 0.57, 7, "2026-02-20T08:30:00"),
        _contact("Marcus Fields", "marcus.fields@corporate.com", "+1-214-555-0177",
                 ["hotel_guest", "conference", "at_risk"], "hotels",
                 "2024-12-28T10:55:00", "2025-12-02T06:55:00", 0.31, 5, "2025-11-18T07:05:00"),
        _contact("Aaliyah Bennett", "aaliyah.bennett@yahoo.com", "+1-470-555-0124",
                 ["hotel_guest", "staycation", "engaged"], "hotels",
                 "2025-05-22T18:15:00", "2026-02-28T10:25:00", 0.62, 8, "2026-02-24T10:02:00"),
        _contact("Luca Romano", "luca.romano@travelmail.eu", "+1-347-555-0185",
                 ["hotel_guest", "loyalty_platinum", "champions"], "hotels",
                 "2024-11-03T08:28:00", "2026-03-08T09:38:00", 0.91, 16, "2026-03-02T09:18:00"),
        _contact("Harper Ellis", "harper.ellis@gmail.com", "+1-512-555-0198",
                 ["hotel_guest", "family_traveler", "engaged"], "hotels",
                 "2025-04-02T14:44:00", "2026-03-03T07:30:00", 0.6, 7, "2026-02-25T07:10:00"),
        _contact("Quentin Price", "quentin.price@business.org", "+1-646-555-0113",
                 ["hotel_guest", "business_traveler", "at_risk"], "hotels",
                 "2024-10-20T13:22:00", "2025-11-28T08:20:00", 0.27, 6, "2025-11-10T07:48:00"),
        _contact("Yara Suleiman", "yara.suleiman@gmail.com", "+1-917-555-0192",
                 ["hotel_guest", "wellness", "champions"], "hotels",
                 "2025-02-26T15:58:00", "2026-03-05T10:08:00", 0.88, 12, "2026-03-01T09:40:00"),
        _contact("Naomi Fraser", "naomi.fraser@outlook.com", "+1-702-555-0168",
                 ["hotel_guest", "luxury_suite", "new"], "hotels",
                 "2026-02-20T09:30:00", "2026-03-15T08:18:00", 0.82, 2, "2026-03-12T08:45:00"),
    ]

    banking_contacts = [
        _contact("Margaret Sullivan", "m.sullivan@gmail.com", "+1-617-555-0134",
                 ["bank_customer", "premium", "credit_card", "champions"], "banking",
                 "2024-10-18T09:20:00", "2026-03-12T09:00:00", 0.88, 18, "2026-03-08T08:40:00"),
        _contact("Kevin Park", "kevin.park@hotmail.com", "+1-213-555-0156",
                 ["bank_customer", "new_account", "loan_applicant", "champions"], "banking",
                 "2026-01-10T12:15:00", "2026-03-15T10:05:00", 0.95, 4, "2026-03-14T10:00:00"),
        _contact("Linda Hoffmann", "linda.h@work.com", "+1-312-555-0178",
                 ["bank_customer", "dormant", "lost"], "banking",
                 "2024-09-05T11:05:00", "2025-04-10T08:50:00", 0.05, 9, None),
        _contact("Samuel Oduya", "s.oduya@gmail.com", "+1-404-555-0145",
                 ["bank_customer", "savings", "engaged"], "banking",
                 "2024-12-03T16:40:00", "2026-02-20T09:30:00", 0.72, 12, "2026-02-17T09:15:00"),
        _contact("Rachel Kim", "rachel.kim@icloud.com", "+1-503-555-0167",
                 ["bank_customer", "credit_card", "champions"], "banking",
                 "2024-11-07T14:22:00", "2026-03-16T09:42:00", 0.96, 22, "2026-03-09T09:18:00"),
        _contact("Diego Alvarez", "diego.alvarez@finance.com", "+1-602-555-0180",
                 ["bank_customer", "mortgage", "engaged"], "banking",
                 "2025-01-28T09:35:00", "2026-02-24T10:10:00", 0.67, 10, "2026-02-20T09:45:00"),
        _contact("Alisha Carter", "alisha.carter@gmail.com", "+1-718-555-0193",
                 ["bank_customer", "student_account", "engaged"], "banking",
                 "2025-04-12T13:10:00", "2026-03-05T08:55:00", 0.58, 7, "2026-02-27T08:20:00"),
        _contact("Noah Williams", "noah.williams@outlook.com", "+1-303-555-0129",
                 ["bank_customer", "premium", "champions"], "banking",
                 "2024-10-25T11:48:00", "2026-03-11T09:08:00", 0.9, 19, "2026-03-04T09:00:00"),
        _contact("Fatima Zahid", "fatima.zahid@gmail.com", "+1-281-555-0151",
                 ["bank_customer", "savings", "engaged"], "banking",
                 "2025-02-06T10:05:00", "2026-02-26T08:20:00", 0.64, 9, "2026-02-20T08:05:00"),
        _contact("Trevor Grant", "trevor.grant@bizmail.com", "+1-704-555-0183",
                 ["bank_customer", "credit_card", "at_risk"], "banking",
                 "2024-11-30T08:25:00", "2025-12-22T07:40:00", 0.33, 8, "2025-12-05T07:10:00"),
        _contact("Imani Brooks", "imani.brooks@yahoo.com", "+1-901-555-0176",
                 ["bank_customer", "checking", "engaged"], "banking",
                 "2025-05-18T12:55:00", "2026-03-03T10:35:00", 0.62, 6, "2026-02-25T09:48:00"),
        _contact("Julian Weber", "julian.weber@financepro.com", "+1-916-555-0114",
                 ["bank_customer", "wealth_management", "champions"], "banking",
                 "2024-10-02T15:22:00", "2026-03-09T09:25:00", 0.91, 21, "2026-03-01T09:10:00"),
        _contact("Emily Chen", "emily.chen@icloud.com", "+1-425-555-0165",
                 ["bank_customer", "home_equity", "engaged"], "banking",
                 "2025-02-24T10:42:00", "2026-02-18T08:55:00", 0.57, 8, "2026-02-12T08:12:00"),
        _contact("Marcus Lee", "marcus.lee@startupmail.com", "+1-512-555-0159",
                 ["bank_customer", "small_business", "champions"], "banking",
                 "2024-09-29T09:58:00", "2026-03-14T09:48:00", 0.87, 16, "2026-03-07T09:20:00"),
        _contact("Patricia Jordan", "patricia.jordan@gmail.com", "+1-973-555-0171",
                 ["bank_customer", "retirement", "engaged"], "banking",
                 "2024-12-14T18:05:00", "2026-02-21T08:38:00", 0.69, 11, "2026-02-17T08:05:00"),
        _contact("Omar Rahman", "omar.rahman@financehub.com", "+1-718-555-0144",
                 ["bank_customer", "loan_applicant", "at_risk"], "banking",
                 "2025-03-09T14:18:00", "2025-12-30T07:55:00", 0.29, 5, "2025-12-12T07:20:00"),
        _contact("Samantha Hughes", "s.hughes@gmail.com", "+1-720-555-0138",
                 ["bank_customer", "credit_card", "champions"], "banking",
                 "2024-11-11T09:11:00", "2026-03-02T09:40:00", 0.82, 13, "2026-02-23T09:05:00"),
        _contact("Andre Lewis", "andre.lewis@outlook.com", "+1-646-555-0154",
                 ["bank_customer", "investment", "engaged"], "banking",
                 "2025-01-04T13:45:00", "2026-02-28T10:15:00", 0.6, 9, "2026-02-20T09:55:00"),
        _contact("Nina Petrova", "nina.petrova@gmail.com", "+1-617-555-0187",
                 ["bank_customer", "dormant", "lost"], "banking",
                 "2024-10-09T16:30:00", "2025-07-05T08:05:00", 0.14, 4, None),
        _contact("Carlos Mendes", "carlos.mendes@finmail.com", "+1-210-555-0196",
                 ["bank_customer", "premium", "champions"], "banking",
                 "2024-09-21T12:25:00", "2026-03-07T09:20:00", 0.9, 17, "2026-02-28T09:02:00"),
        _contact("Jasmine Ortiz", "jasmine.ortiz@yahoo.com", "+1-480-555-0127",
                 ["bank_customer", "checking", "engaged"], "banking",
                 "2025-04-30T09:50:00", "2026-02-27T08:05:00", 0.55, 6, "2026-02-21T07:55:00"),
        _contact("Logan Matthews", "logan.matthews@gmail.com", "+1-505-555-0191",
                 ["bank_customer", "new_account", "new"], "banking",
                 "2026-02-18T11:30:00", "2026-03-13T10:25:00", 0.81, 2, "2026-03-10T10:02:00"),
        _contact("Riya Desai", "riya.desai@outlook.com", "+1-971-555-0135",
                 ["bank_customer", "credit_card", "engaged"], "banking",
                 "2024-12-27T17:05:00", "2026-03-04T08:25:00", 0.68, 10, "2026-02-26T08:00:00"),
        _contact("Benjamin Scott", "ben.scott@financepros.com", "+1-281-555-0188",
                 ["bank_customer", "wealth_management", "champions"], "banking",
                 "2024-10-31T10:42:00", "2026-03-10T09:35:00", 0.89, 18, "2026-03-02T09:18:00"),
        _contact("Helena Fischer", "helena.fischer@gmail.com", "+1-949-555-0170",
                 ["bank_customer", "loan_applicant", "at_risk"], "banking",
                 "2025-02-10T08:15:00", "2025-11-30T07:20:00", 0.34, 6, "2025-11-22T07:05:00"),
    ]

    retail_contacts = [
        _contact("Amanda Foster", "amanda.f@gmail.com", "+1-718-555-0112",
                 ["retail_customer", "vip", "champions"], "retail",
                 "2024-10-05T11:20:00", "2026-03-14T09:35:00", 0.94, 31, "2026-03-07T09:10:00"),
        _contact("Tyler Brooks", "t.brooks@outlook.com", "+1-214-555-0189",
                 ["retail_customer", "bargain_hunter", "engaged"], "retail",
                 "2025-02-14T16:45:00", "2026-03-05T08:50:00", 0.68, 16, "2026-02-27T08:20:00"),
        _contact("Neha Sharma", "neha.s@yahoo.com", "+1-408-555-0134",
                 ["retail_customer", "abandoned_cart", "at_risk"], "retail",
                 "2024-08-22T10:12:00", "2026-01-18T07:40:00", 0.42, 8, "2026-01-11T07:10:00"),
        _contact("Carlos Reyes", "c.reyes@gmail.com", "+1-210-555-0156",
                 ["retail_customer", "seasonal", "lost"], "retail",
                 "2024-10-01T09:35:00", "2025-12-26T10:25:00", 0.12, 5, None),
        _contact("Olivia Turner", "olivia.t@icloud.com", "+1-206-555-0178",
                 ["retail_customer", "loyalty_gold", "vip", "champions"], "retail",
                 "2024-11-19T12:05:00", "2026-03-11T09:20:00", 0.89, 27, "2026-03-04T09:00:00"),
        _contact("Jason Patel", "jason.patel@gmail.com", "+1-312-555-0161",
                 ["retail_customer", "flash_sale", "engaged"], "retail",
                 "2025-01-09T13:15:00", "2026-02-25T08:42:00", 0.63, 11, "2026-02-18T08:22:00"),
        _contact("Maya Collins", "maya.collins@yahoo.com", "+1-347-555-0190",
                 ["retail_customer", "curbside_pickup", "engaged"], "retail",
                 "2025-03-03T17:32:00", "2026-03-03T09:12:00", 0.6, 10, "2026-02-24T08:40:00"),
        _contact("Ethan Rivera", "ethan.rivera@outlook.com", "+1-415-555-0143",
                 ["retail_customer", "vip", "champions"], "retail",
                 "2024-10-28T09:25:00", "2026-03-09T09:55:00", 0.9, 24, "2026-03-01T09:18:00"),
        _contact("Sophie Laurent", "sophie.laurent@gmail.com", "+1-404-555-0184",
                 ["retail_customer", "Style_Box", "engaged"], "retail",
                 "2025-05-01T14:18:00", "2026-03-04T07:55:00", 0.58, 9, "2026-02-25T07:30:00"),
        _contact("Dylan Hughes", "dylan.hughes@shoppingmail.com", "+1-512-555-0179",
                 ["retail_customer", "bargain_hunter", "at_risk"], "retail",
                 "2024-12-17T11:45:00", "2025-12-08T08:05:00", 0.36, 7, "2025-11-26T07:45:00"),
        _contact("Jade Thompson", "jade.thompson@icloud.com", "+1-917-555-0152",
                 ["retail_customer", "vip", "champions"], "retail",
                 "2024-11-08T12:35:00", "2026-03-13T09:05:00", 0.91, 26, "2026-03-05T09:00:00"),
        _contact("Miguel Santos", "miguel.santos@gmail.com", "+1-623-555-0195",
                 ["retail_customer", "limited_drop", "engaged"], "retail",
                 "2025-02-27T10:11:00", "2026-02-22T08:10:00", 0.66, 12, "2026-02-16T07:52:00"),
        _contact("Renee Park", "renee.park@yahoo.com", "+1-949-555-0188",
                 ["retail_customer", "loyalty_silver", "engaged"], "retail",
                 "2024-09-26T16:28:00", "2026-02-28T09:25:00", 0.62, 14, "2026-02-20T09:00:00"),
        _contact("Caleb Morgan", "caleb.morgan@outlook.com", "+1-872-555-0125",
                 ["retail_customer", "outlet_shopper", "at_risk"], "retail",
                 "2024-10-30T18:40:00", "2025-10-18T07:05:00", 0.24, 6, "2025-10-02T07:00:00"),
        _contact("Isabel Romero", "isabel.romero@gmail.com", "+1-702-555-0173",
                 ["retail_customer", "vip", "champions"], "retail",
                 "2024-12-08T13:05:00", "2026-03-06T10:12:00", 0.88, 23, "2026-02-26T09:48:00"),
        _contact("Logan Carter", "logan.carter@techmail.com", "+1-571-555-0197",
                 ["retail_customer", "electronics", "engaged"], "retail",
                 "2025-01-22T09:30:00", "2026-03-02T08:05:00", 0.59, 10, "2026-02-24T07:40:00"),
        _contact("Hailey Nguyen", "hailey.nguyen@gmail.com", "+1-303-555-0160",
                 ["retail_customer", "seasonal", "engaged"], "retail",
                 "2025-04-07T08:55:00", "2026-02-18T09:10:00", 0.54, 9, "2026-02-12T08:38:00"),
        _contact("Mohamed Ali", "m.ali@shopmail.com", "+1-651-555-0141",
                 ["retail_customer", "flash_sale", "at_risk"], "retail",
                 "2024-11-25T11:20:00", "2025-11-14T07:25:00", 0.31, 7, "2025-10-30T07:05:00"),
        _contact("Rebekah Stone", "rebekah.stone@yahoo.com", "+1-619-555-0155",
                 ["retail_customer", "vip", "champions"], "retail",
                 "2024-10-16T10:44:00", "2026-03-10T09:30:00", 0.86, 21, "2026-03-02T09:12:00"),
        _contact("Andre Miller", "andre.miller@gmail.com", "+1-917-555-0199",
                 ["retail_customer", "abandoned_cart", "lost"], "retail",
                 "2024-09-12T14:25:00", "2025-07-28T08:18:00", 0.11, 4, None),
        _contact("Clara Jensen", "clara.jensen@fashionhub.com", "+1-425-555-0186",
                 ["retail_customer", "vip", "champions"], "retail",
                 "2024-12-29T12:30:00", "2026-03-07T09:50:00", 0.9, 22, "2026-02-25T09:05:00"),
        _contact("Gavin Lee", "gavin.lee@outlook.com", "+1-801-555-0172",
                 ["retail_customer", "loyalty_bronze", "engaged"], "retail",
                 "2025-02-16T15:10:00", "2026-02-23T08:45:00", 0.56, 8, "2026-02-15T08:15:00"),
        _contact("Tessa Moore", "tessa.moore@gmail.com", "+1-520-555-0158",
                 ["retail_customer", "Style_Box", "engaged"], "retail",
                 "2025-05-06T10:25:00", "2026-03-01T07:35:00", 0.6, 9, "2026-02-22T07:18:00"),
        _contact("Ralph Dixon", "ralph.dixon@shoppingmail.com", "+1-415-555-0187",
                 ["retail_customer", "bargain_hunter", "at_risk"], "retail",
                 "2024-10-09T09:42:00", "2025-12-04T08:12:00", 0.34, 7, "2025-11-18T07:40:00"),
        _contact("Yvette Brooks", "yvette.brooks@gmail.com", "+1-770-555-0140",
                 ["retail_customer", "vip", "champions"], "retail",
                 "2025-01-30T11:05:00", "2026-03-12T10:22:00", 0.87, 20, "2026-03-04T09:55:00"),
    ]

    utility_contacts = [
        _contact("Frank Nguyen", "frank.n@gmail.com", "+1-602-555-0123",
                 ["utility_customer", "residential", "eco_plan", "engaged"], "utilities",
                 "2024-12-15T09:25:00", "2026-03-08T07:45:00", 0.81, 13, "2026-03-03T07:20:00"),
        _contact("Barbara Walsh", "b.walsh@hotmail.com", "+1-512-555-0145",
                 ["utility_customer", "high_usage", "at_risk"], "utilities",
                 "2024-10-05T11:40:00", "2026-01-02T08:18:00", 0.38, 9, "2025-12-20T07:55:00"),
        _contact("George Patel", "george.p@business.com", "+1-480-555-0167",
                 ["utility_customer", "small_business", "engaged"], "utilities",
                 "2025-03-10T14:05:00", "2026-02-25T09:12:00", 0.74, 17, "2026-02-19T09:00:00", "Patel Markets LLC"),
        _contact("Diana Morales", "diana.m@gmail.com", "+1-623-555-0189",
                 ["utility_customer", "new_connection", "new"], "utilities",
                 "2026-02-01T08:50:00", "2026-03-13T08:05:00", 0.91, 2, "2026-03-10T07:50:00"),
        _contact("Henry Jackson", "h.jackson@yahoo.com", "+1-520-555-0134",
                 ["utility_customer", "late_payer", "lost"], "utilities",
                 "2024-12-05T13:22:00", "2025-08-15T07:25:00", 0.08, 6, None),
        _contact("Samantha Blake", "samantha.blake@home.com", "+1-928-555-0119",
                 ["utility_customer", "residential", "engaged"], "utilities",
                 "2025-02-04T10:12:00", "2026-02-20T08:48:00", 0.63, 11, "2026-02-14T08:32:00"),
        _contact("Rafael Ortiz", "rafael.ortiz@bizmail.com", "+1-505-555-0175",
                 ["utility_customer", "small_business", "champions"], "utilities",
                 "2024-11-18T12:35:00", "2026-03-05T09:25:00", 0.85, 15, "2026-02-27T09:05:00", "Ortiz Auto Care"),
        _contact("Linda Barrett", "linda.barrett@gmail.com", "+1-435-555-0194",
                 ["utility_customer", "solar_home", "champions"], "utilities",
                 "2024-10-12T09:50:00", "2026-03-09T08:35:00", 0.9, 16, "2026-03-02T08:05:00"),
        _contact("Quincy Howard", "quincy.howard@outlook.com", "+1-775-555-0181",
                 ["utility_customer", "residential", "at_risk"], "utilities",
                 "2025-01-16T15:02:00", "2025-12-10T07:45:00", 0.29, 5, "2025-11-27T07:22:00"),
        _contact("Heather Mills", "heather.mills@gmail.com", "+1-623-555-0150",
                 ["utility_customer", "high_usage", "engaged"], "utilities",
                 "2024-12-28T13:40:00", "2026-03-06T09:05:00", 0.69, 12, "2026-02-28T08:45:00"),
        _contact("Devon Price", "devon.price@energyco.com", "+1-480-555-0176",
                 ["utility_customer", "commercial", "engaged"], "utilities",
                 "2025-03-22T11:30:00", "2026-03-01T08:55:00", 0.65, 10, "2026-02-22T08:32:00", "Price Fitness Centers"),
        _contact("Leticia Gomez", "leticia.gomez@gmail.com", "+1-520-555-0190",
                 ["utility_customer", "residential", "engaged"], "utilities",
                 "2025-05-02T09:05:00", "2026-02-27T09:22:00", 0.6, 8, "2026-02-20T08:40:00"),
        _contact("Owen Schultz", "owen.schultz@outlook.com", "+1-928-555-0164",
                 ["utility_customer", "eco_plan", "champions"], "utilities",
                 "2024-11-02T12:45:00", "2026-03-04T08:15:00", 0.86, 14, "2026-02-25T07:55:00"),
        _contact("Priyanka Desai", "priyanka.desai@gmail.com", "+1-480-555-0139",
                 ["utility_customer", "residential", "engaged"], "utilities",
                 "2025-02-18T10:28:00", "2026-02-21T07:58:00", 0.58, 7, "2026-02-14T07:40:00"),
        _contact("Martin Cole", "martin.cole@techpark.com", "+1-602-555-0170",
                 ["utility_customer", "commercial", "at_risk"], "utilities",
                 "2024-09-29T09:35:00", "2025-11-09T08:12:00", 0.32, 6, "2025-10-30T07:55:00", "TechPark Labs"),
        _contact("Natalie Pierce", "natalie.pierce@gmail.com", "+1-623-555-0131",
                 ["utility_customer", "smart_home", "champions"], "utilities",
                 "2024-12-20T11:52:00", "2026-03-10T09:30:00", 0.88, 13, "2026-03-03T09:05:00"),
        _contact("Gavin Shah", "gavin.shah@outlook.com", "+1-520-555-0128",
                 ["utility_customer", "residential", "engaged"], "utilities",
                 "2025-04-14T09:20:00", "2026-02-24T08:42:00", 0.55, 7, "2026-02-18T08:12:00"),
        _contact("Allison Reed", "allison.reed@gmail.com", "+1-480-555-0153",
                 ["utility_customer", "late_payer", "lost"], "utilities",
                 "2024-10-22T16:05:00", "2025-07-18T07:18:00", 0.1, 4, None),
        _contact("Xavier Martin", "x.martin@breweryco.com", "+1-623-555-0188",
                 ["utility_customer", "small_business", "engaged"], "utilities",
                 "2024-11-30T10:12:00", "2026-02-28T09:05:00", 0.67, 11, "2026-02-21T08:50:00", "Copper State Brewery"),
        _contact("Sienna Lopez", "sienna.lopez@gmail.com", "+1-602-555-0116",
                 ["utility_customer", "new_connection", "new"], "utilities",
                 "2026-02-10T12:18:00", "2026-03-14T08:10:00", 0.88, 2, "2026-03-12T07:55:00"),
    ]

    manufacturing_contacts = [
        _contact("Steve Harrington", "s.harrington@steelcorp.com", "+1-216-555-0112",
                 ["manufacturing_client", "wholesale_buyer", "champions"], "manufacturing",
                 "2024-09-20T10:15:00", "2026-03-10T08:35:00", 0.87, 19, "2026-03-04T08:20:00", "SteelCorp Industries"),
        _contact("Patricia Yuen", "p.yuen@buildfast.com", "+1-713-555-0134",
                 ["manufacturing_client", "contractor", "engaged"], "manufacturing",
                 "2024-12-18T13:22:00", "2026-02-22T09:05:00", 0.71, 14, "2026-02-16T08:45:00", "BuildFast Construction"),
        _contact("Marcus Webb", "m.webb@infragroup.com", "+1-832-555-0156",
                 ["manufacturing_client", "procurement", "at_risk"], "manufacturing",
                 "2024-11-10T09:42:00", "2025-12-10T07:55:00", 0.33, 7, "2025-11-28T07:25:00", "InfraGroup LLC"),
        _contact("Janet Collins", "j.collins@siteworks.com", "+1-614-555-0178",
                 ["manufacturing_client", "site_manager", "new"], "manufacturing",
                 "2025-12-01T11:18:00", "2026-03-14T09:20:00", 0.88, 3, "2026-03-09T08:48:00", "SiteWorks Engineering"),
        _contact("Brian Kowalski", "b.kowalski@heavymach.com", "+1-414-555-0189",
                 ["manufacturing_client", "maintenance_client", "lost"], "manufacturing",
                 "2024-10-12T14:08:00", "2025-06-30T08:05:00", 0.06, 11, None, "Heavy Machinery Co"),
        _contact("Angela Ruiz", "a.ruiz@precisionparts.com", "+1-630-555-0144",
                 ["manufacturing_client", "wholesale_buyer", "engaged"], "manufacturing",
                 "2025-01-25T10:25:00", "2026-02-28T08:48:00", 0.64, 9, "2026-02-21T08:20:00", "Precision Parts Ltd."),
        _contact("Tom Becker", "tom.becker@buildgrid.com", "+1-405-555-0169",
                 ["manufacturing_client", "contractor", "champions"], "manufacturing",
                 "2024-09-30T09:30:00", "2026-03-08T09:35:00", 0.85, 16, "2026-03-02T09:05:00", "BuildGrid Contractors"),
        _contact("Linh Tran", "linh.tran@summitsupply.com", "+1-303-555-0193",
                 ["manufacturing_client", "procurement", "engaged"], "manufacturing",
                 "2024-12-07T12:45:00", "2026-02-24T07:58:00", 0.68, 10, "2026-02-18T07:35:00", "Summit Supply Co."),
        _contact("George Walters", "george.walters@infraserve.com", "+1-801-555-0182",
                 ["manufacturing_client", "site_manager", "at_risk"], "manufacturing",
                 "2024-11-25T15:05:00", "2025-11-18T08:12:00", 0.29, 6, "2025-11-05T07:55:00", "InfraServe Group"),
        _contact("Priya Banerjee", "priya.banerjee@fabricon.com", "+1-972-555-0174",
                 ["manufacturing_client", "maintenance_client", "engaged"], "manufacturing",
                 "2025-02-14T14:18:00", "2026-02-26T09:05:00", 0.6, 8, "2026-02-19T08:40:00", "Fabricon Manufacturing"),
        _contact("Elliot Graham", "elliot.graham@structural.co", "+1-612-555-0196",
                 ["manufacturing_client", "wholesale_buyer", "champions"], "manufacturing",
                 "2024-12-30T09:12:00", "2026-03-12T09:32:00", 0.9, 18, "2026-03-05T09:05:00", "Structural Co."),
        _contact("Isabella Decker", "isabella.decker@metrobuild.com", "+1-215-555-0153",
                 ["manufacturing_client", "contractor", "engaged"], "manufacturing",
                 "2025-03-05T11:54:00", "2026-02-21T08:20:00", 0.58, 7, "2026-02-15T07:52:00", "MetroBuild Contractors"),
        _contact("Zhang Wei", "zhang.wei@megaequip.cn", "+1-917-555-0188",
                 ["manufacturing_client", "procurement", "champions"], "manufacturing",
                 "2024-10-07T10:48:00", "2026-03-06T08:58:00", 0.86, 15, "2026-02-27T08:40:00", "MegaEquip Global"),
        _contact("Hannah Moore", "hannah.moore@materialsupply.com", "+1-615-555-0121",
                 ["manufacturing_client", "wholesale_buyer", "engaged"], "manufacturing",
                 "2024-11-14T12:32:00", "2026-02-19T07:40:00", 0.63, 9, "2026-02-13T07:20:00", "Material Supply Co."),
        _contact("Jorge Ramirez", "jorge.ramirez@equipos.mx", "+1-956-555-0166",
                 ["manufacturing_client", "maintenance_client", "at_risk"], "manufacturing",
                 "2024-10-26T09:20:00", "2025-10-30T08:05:00", 0.26, 5, "2025-10-12T07:48:00", "Equipos Norte"),
        _contact("Alexa Cooper", "alexa.cooper@constructia.com", "+1-404-555-0198",
                 ["manufacturing_client", "site_manager", "engaged"], "manufacturing",
                 "2025-01-30T15:18:00", "2026-02-28T08:35:00", 0.61, 8, "2026-02-21T08:12:00", "Constructia Group"),
        _contact("Mustafa Khan", "mustafa.khan@railbuild.com", "+1-646-555-0138",
                 ["manufacturing_client", "procurement", "champions"], "manufacturing",
                 "2024-09-18T10:05:00", "2026-03-11T09:10:00", 0.92, 20, "2026-03-03T08:55:00", "RailBuild Corp."),
        _contact("Emily Watts", "emily.watts@heavyline.com", "+1-708-555-0159",
                 ["manufacturing_client", "maintenance_client", "engaged"], "manufacturing",
                 "2025-02-08T13:05:00", "2026-02-23T07:58:00", 0.57, 7, "2026-02-16T07:35:00", "HeavyLine Services"),
        _contact("Calvin Ross", "calvin.ross@foundryworks.com", "+1-303-555-0180",
                 ["manufacturing_client", "wholesale_buyer", "champions"], "manufacturing",
                 "2024-12-22T11:18:00", "2026-03-07T09:22:00", 0.88, 17, "2026-02-28T09:02:00", "FoundryWorks Inc."),
        _contact("Yvette Sinclair", "y.sinclair@steelbridge.co.uk", "+1-201-555-0177",
                 ["manufacturing_client", "contractor", "engaged"], "manufacturing",
                 "2025-03-18T09:48:00", "2026-02-26T08:25:00", 0.65, 9, "2026-02-19T08:05:00", "SteelBridge Engineering"),
    ]

    restaurant_contacts = [
        _contact("Emma Richardson", "emma.r@gmail.com", "+1-312-555-0123",
                 ["restaurant_guest", "regular", "champions"], "restaurant",
                 "2024-10-12T11:05:00", "2026-03-15T12:25:00", 0.93, 24, "2026-03-08T12:00:00"),
        _contact("Nathan Pham", "n.pham@outlook.com", "+1-714-555-0145",
                 ["restaurant_guest", "delivery_only", "engaged"], "restaurant",
                 "2024-06-25T13:30:00", "2026-03-02T19:10:00", 0.66, 13, "2026-02-23T18:45:00"),
        _contact("Isabella Greco", "i.greco@gmail.com", "+1-212-555-0167",
                 ["restaurant_guest", "birthday_club", "vip", "champions"], "restaurant",
                 "2024-12-01T10:48:00", "2026-02-14T11:55:00", 0.85, 18, "2026-02-08T11:30:00"),
        _contact("Christopher Lee", "c.lee@company.com", "+1-415-555-0189",
                 ["restaurant_guest", "corporate_client", "engaged"], "restaurant",
                 "2024-09-14T09:32:00", "2026-03-07T10:20:00", 0.77, 9, "2026-03-01T09:55:00", "TechCorp SF"),
        _contact("Mia Thompson", "mia.t@yahoo.com", "+1-617-555-0134",
                 ["restaurant_guest", "lapsed", "lost"], "restaurant",
                 "2024-04-18T12:42:00", "2025-09-01T08:15:00", 0.09, 4, None),
        _contact("Luca Bianchi", "luca.bianchi@gmail.com", "+1-702-555-0157",
                 ["restaurant_guest", "regular", "champions"], "restaurant",
                 "2024-10-28T18:05:00", "2026-03-11T19:10:00", 0.9, 21, "2026-03-04T18:42:00"),
        _contact("Harper Young", "harper.young@icloud.com", "+1-312-555-0171",
                 ["restaurant_guest", "weekend_brunch", "engaged"], "restaurant",
                 "2025-02-09T10:30:00", "2026-03-03T10:45:00", 0.64, 11, "2026-02-25T10:18:00"),
        _contact("Omar Latif", "omar.latif@gmail.com", "+1-714-555-0188",
                 ["restaurant_guest", "delivery_only", "at_risk"], "restaurant",
                 "2024-11-15T20:12:00", "2025-12-20T19:35:00", 0.31, 6, "2025-12-05T19:10:00"),
        _contact("Grace Mitchell", "grace.mitchell@outlook.com", "+1-212-555-0114",
                 ["restaurant_guest", "regular", "champions"], "restaurant",
                 "2024-09-08T13:40:00", "2026-03-09T12:42:00", 0.88, 22, "2026-03-02T12:15:00"),
        _contact("Noah Patel", "noah.patel@deliverymail.com", "+1-310-555-0163",
                 ["restaurant_guest", "delivery_only", "engaged"], "restaurant",
                 "2025-03-18T18:05:00", "2026-02-27T19:22:00", 0.58, 8, "2026-02-21T18:45:00"),
        _contact("Layla Evans", "layla.evans@gmail.com", "+1-617-555-0185",
                 ["restaurant_guest", "vip", "champions"], "restaurant",
                 "2024-10-30T09:25:00", "2026-03-05T11:12:00", 0.9, 20, "2026-02-26T10:45:00"),
        _contact("George Chen", "george.chen@corpmeal.com", "+1-303-555-0176",
                 ["restaurant_guest", "corporate_client", "engaged"], "restaurant",
                 "2024-11-22T12:45:00", "2026-02-29T13:10:00", 0.7, 10, "2026-02-21T12:52:00", "Denver FinTech"),
        _contact("Avery Brooks", "avery.brooks@yahoo.com", "+1-206-555-0170",
                 ["restaurant_guest", "happy_hour", "engaged"], "restaurant",
                 "2025-01-05T17:15:00", "2026-02-23T17:48:00", 0.6, 9, "2026-02-16T17:22:00"),
        _contact("Diego Martinez", "diego.martinez@gmail.com", "+1-503-555-0130",
                 ["restaurant_guest", "regular", "champions"], "restaurant",
                 "2024-12-09T12:32:00", "2026-03-13T12:58:00", 0.86, 19, "2026-03-05T12:25:00"),
        _contact("Chloe Simmons", "chloe.simmons@outlook.com", "+1-615-555-0186",
                 ["restaurant_guest", "family_dinner", "engaged"], "restaurant",
                 "2025-02-20T18:48:00", "2026-02-24T18:05:00", 0.57, 7, "2026-02-17T17:42:00"),
        _contact("Ethan Hall", "ethan.hall@deliveryapp.com", "+1-347-555-0196",
                 ["restaurant_guest", "delivery_only", "at_risk"], "restaurant",
                 "2024-11-02T19:20:00", "2025-11-18T20:45:00", 0.28, 5, "2025-11-05T20:18:00"),
        _contact("Sara Lopez", "sara.lopez@gmail.com", "+1-786-555-0149",
                 ["restaurant_guest", "regular", "champions"], "restaurant",
                 "2024-10-17T09:35:00", "2026-03-06T09:48:00", 0.89, 21, "2026-02-28T09:25:00"),
        _contact("Logan Wright", "logan.wright@yahoo.com", "+1-212-555-0180",
                 ["restaurant_guest", "birthday_club", "engaged"], "restaurant",
                 "2025-03-09T18:10:00", "2026-02-18T18:45:00", 0.63, 8, "2026-02-12T18:20:00"),
        _contact("Priyanka Singh", "priyanka.singh@outlook.com", "+1-718-555-0168",
                 ["restaurant_guest", "vip", "champions"], "restaurant",
                 "2024-09-22T11:55:00", "2026-03-04T12:35:00", 0.91, 23, "2026-02-24T12:05:00"),
        _contact("Oliver Scott", "oliver.scott@gmail.com", "+1-415-555-0133",
                 ["restaurant_guest", "lapsed", "lost"], "restaurant",
                 "2024-11-27T20:05:00", "2025-08-08T19:10:00", 0.12, 4, None),
        _contact("Kimberly Reyes", "kim.reyes@gmail.com", "+1-213-555-0175",
                 ["restaurant_guest", "weekend_brunch", "engaged"], "restaurant",
                 "2025-01-28T10:32:00", "2026-03-01T11:05:00", 0.58, 8, "2026-02-22T10:42:00"),
        _contact("Daniel Cooper", "dan.cooper@consulting.com", "+1-312-555-0198",
                 ["restaurant_guest", "corporate_client", "champions"], "restaurant",
                 "2024-12-21T13:08:00", "2026-03-08T13:25:00", 0.84, 15, "2026-03-01T12:55:00", "Cooper Consulting"),
        _contact("Jasmine Flores", "jasmine.flores@gmail.com", "+1-602-555-0184",
                 ["restaurant_guest", "regular", "champions"], "restaurant",
                 "2024-10-08T09:30:00", "2026-03-11T10:12:00", 0.88, 22, "2026-03-03T09:48:00"),
        _contact("Lucas Mendes", "lucas.mendes@yahoo.com", "+1-305-555-0154",
                 ["restaurant_guest", "delivery_only", "engaged"], "restaurant",
                 "2025-02-15T20:20:00", "2026-02-26T20:55:00", 0.6, 9, "2026-02-19T20:18:00"),
        _contact("Valentina Rossi", "valentina.rossi@outlook.com", "+1-702-555-0126",
                 ["restaurant_guest", "vip", "champions"], "restaurant",
                 "2024-11-11T12:25:00", "2026-03-14T12:48:00", 0.9, 20, "2026-03-07T12:18:00"),
    ]

    education_contacts = [
        _contact("Aiden Murphy", "aiden.m@gmail.com", "+1-617-555-0112",
                 ["education_student", "active", "exam_prep", "champions"], "education",
                 "2025-06-01T09:10:00", "2026-03-16T08:55:00", 0.96, 21, "2026-03-09T08:30:00"),
        _contact("Grace Liu", "grace.liu@outlook.com", "+1-408-555-0134",
                 ["education_student", "parent", "k12", "engaged"], "education",
                 "2024-08-15T12:25:00", "2026-03-03T09:15:00", 0.74, 15, "2026-02-25T08:48:00"),
        _contact("Ethan Williams", "e.williams@university.edu", "+1-617-555-0156",
                 ["education_student", "corporate_learner", "at_risk"], "education",
                 "2024-11-20T09:50:00", "2026-01-25T07:35:00", 0.41, 8, "2026-01-14T07:10:00", "Brightline Analytics"),
        _contact("Zoe Andrews", "zoe.a@gmail.com", "+1-503-555-0178",
                 ["education_student", "dropped_out", "lost"], "education",
                 "2025-02-28T14:12:00", "2025-10-12T08:18:00", 0.07, 5, None),
        _contact("Ryan Patel", "r.patel@gmail.com", "+1-408-555-0189",
                 ["education_student", "new", "exam_prep"], "education",
                 "2026-02-15T11:32:00", "2026-03-14T09:05:00", 0.89, 2, "2026-03-10T08:45:00"),
        _contact("Lily Thompson", "lily.thompson@learninghub.com", "+1-312-555-0147",
                 ["education_student", "active", "champions"], "education",
                 "2024-09-10T10:18:00", "2026-03-08T09:25:00", 0.92, 18, "2026-03-02T09:10:00"),
        _contact("Mateo Garcia", "mateo.garcia@yahoo.com", "+1-505-555-0129",
                 ["education_student", "parent", "engaged"], "education",
                 "2024-10-27T15:45:00", "2026-02-28T10:00:00", 0.63, 12, "2026-02-21T09:35:00"),
        _contact("Sienna Brooks", "sienna.brooks@outlook.com", "+1-718-555-0162",
                 ["education_student", "corporate_learner", "engaged"], "education",
                 "2025-01-08T13:35:00", "2026-03-02T08:12:00", 0.6, 9, "2026-02-23T07:55:00", "NextGen Retail"),
        _contact("Owen Parker", "owen.parker@gmail.com", "+1-213-555-0183",
                 ["education_student", "exam_prep", "champions"], "education",
                 "2024-12-05T12:05:00", "2026-03-10T09:30:00", 0.88, 17, "2026-03-03T09:05:00"),
        _contact("Harper Singh", "harper.singh@yahoo.com", "+1-415-555-0146",
                 ["education_student", "parent", "engaged"], "education",
                 "2024-11-16T10:22:00", "2026-02-20T08:38:00", 0.67, 11, "2026-02-13T08:10:00"),
        _contact("Isabelle Martin", "isabelle.martin@students.io", "+1-617-555-0195",
                 ["education_student", "active", "champions"], "education",
                 "2025-03-15T09:05:00", "2026-03-06T09:18:00", 0.9, 16, "2026-02-28T08:55:00"),
        _contact("Caleb Johnson", "caleb.johnson@learningmail.com", "+1-347-555-0174",
                 ["education_student", "corporate_learner", "at_risk"], "education",
                 "2024-09-28T14:30:00", "2025-12-05T08:00:00", 0.33, 7, "2025-11-20T07:48:00", "Johnson Tech Support"),
        _contact("Emily Carter", "emily.carter@gmail.com", "+1-512-555-0153",
                 ["education_student", "k12", "engaged"], "education",
                 "2025-02-11T16:25:00", "2026-02-26T09:55:00", 0.58, 8, "2026-02-19T09:30:00"),
        _contact("Noah Hernandez", "noah.hernandez@prepnow.com", "+1-718-555-0192",
                 ["education_student", "exam_prep", "champions"], "education",
                 "2024-10-06T11:50:00", "2026-03-09T08:40:00", 0.87, 18, "2026-03-03T08:22:00"),
        _contact("Madison Clark", "madison.clark@yahoo.com", "+1-702-555-0150",
                 ["education_student", "parent", "engaged"], "education",
                 "2024-12-24T13:08:00", "2026-02-27T09:05:00", 0.61, 9, "2026-02-20T08:45:00"),
        _contact("Darius Coleman", "darius.coleman@bizlearning.com", "+1-206-555-0166",
                 ["education_student", "corporate_learner", "engaged"], "education",
                 "2025-01-29T10:35:00", "2026-02-23T08:15:00", 0.55, 7, "2026-02-15T07:52:00", "Skyline Logistics"),
        _contact("Victoria Adams", "victoria.adams@gmail.com", "+1-303-555-0120",
                 ["education_student", "active", "champions"], "education",
                 "2024-09-18T09:28:00", "2026-03-05T08:32:00", 0.9, 19, "2026-02-27T08:05:00"),
        _contact("Leo Turner", "leo.turner@outlook.com", "+1-212-555-0173",
                 ["education_student", "exam_prep", "engaged"], "education",
                 "2025-03-30T14:48:00", "2026-02-24T09:25:00", 0.6, 8, "2026-02-18T08:55:00"),
        _contact("Quinn Murphy", "quinn.murphy@gmail.com", "+1-917-555-0184",
                 ["education_student", "parent", "at_risk"], "education",
                 "2024-10-25T16:05:00", "2025-11-12T08:12:00", 0.28, 5, "2025-10-30T07:55:00"),
        _contact("Hannah Davis", "hannah.davis@learningworks.org", "+1-505-555-0168",
                 ["education_student", "active", "champions"], "education",
                 "2024-12-02T11:38:00", "2026-03-11T09:02:00", 0.88, 17, "2026-03-03T08:40:00"),
    ]

    all_contacts = (
        hotel_contacts
        + banking_contacts
        + retail_contacts
        + utility_contacts
        + manufacturing_contacts
        + restaurant_contacts
        + education_contacts
    )

    campaign_seeds = [
        {
            "name": "Spring Getaway — Loyalty Members",
            "industry": "hotels",
            "segment": "hotel_guest",
            "status": "Sent",
            "goal": "Promote spring packages to loyalty gold members",
            "email_subject": "Your exclusive spring offer awaits 🌸",
            "email_body": "<div><h2>Unwind this spring</h2><p>Our loyalty gold guests receive early access to elevated suites, sunrise spa sessions, and curated dining. Secure your escape before March 20.</p><p><a href=\"https://launchpadmarketing.ai/hotels\"><strong>Unlock your spring package</strong></a></p></div>",
            "sms_body": "LaunchPad Hotels: Your spring loyalty offer is ready. Reserve now and enjoy suite upgrades. Reply STOP to unsubscribe.",
            "scheduled_at": "2026-03-10T09:00:00",
            "mock_analytics": {
                "sent": 18,
                "open_rate": 44,
                "click_rate": 12,
                "unsubscribe_rate": 0.5,
                "sms_delivery_rate": 97,
                "recorded_at": "2026-03-10T09:00:00",
            },
        },
        {
            "name": "Summer Preview Campaign",
            "industry": "hotels",
            "segment": "hotel_guest",
            "status": "Draft",
            "goal": "Early preview of summer packages to past guests",
            "email_subject": "Summer is coming — be the first to know ☀️",
            "email_body": "<div><h2>Preview our 2026 summer lineup</h2><p>Sunset cabanas, chef-led grill evenings, and coastal excursions are waiting. Confirm your interest so we can hold space before the public launch.</p><p><a href=\"https://launchpadmarketing.ai/hotels/summer\"><strong>Preview the collection</strong></a></p></div>",
            "sms_body": "LaunchPad Hotels: Summer preview is live. Tap for first access. Reply STOP to unsubscribe.",
            "scheduled_at": None,
        },
        {
            "name": "Platinum Card Upgrade Drive",
            "industry": "banking",
            "segment": "bank_customer",
            "status": "Sent",
            "goal": "Offer premium card upgrade to customers with 12+ months good standing",
            "email_subject": "You've earned it — upgrade to Platinum today",
            "email_body": "<div><h2>Elevate to Platinum</h2><p>No annual fee for the first year, airport lounge access, and 4% dining cash back. Your stellar payment history qualifies you instantly.</p><p><a href=\"https://launchpadmarketing.ai/banking/platinum\"><strong>Upgrade my card</strong></a></p></div>",
            "sms_body": "LaunchPad Bank: Tap to activate your Platinum upgrade perks. Reply STOP to unsubscribe.",
            "scheduled_at": "2026-03-05T10:00:00",
            "mock_analytics": {
                "sent": 22,
                "open_rate": 38,
                "click_rate": 9,
                "unsubscribe_rate": 0.3,
                "sms_delivery_rate": 99,
                "recorded_at": "2026-03-05T10:00:00",
            },
        },
        {
            "name": "Loan Pre-Approval Alert",
            "industry": "banking",
            "segment": "bank_customer",
            "status": "Draft",
            "goal": "Notify pre-approved customers for personal loan up to $25,000",
            "email_subject": "You're pre-approved — claim your offer",
            "email_body": "<div><h2>Access up to $25,000 in 24 hours</h2><p>Your profile is pre-approved. Adjust your term, choose a payment date, and e-sign in minutes.</p><p><a href=\"https://launchpadmarketing.ai/banking/loan-offer\"><strong>Review your offer</strong></a></p></div>",
            "sms_body": "LaunchPad Bank: You’re pre-approved for up to $25K. Review the offer now. Reply STOP to unsubscribe.",
            "scheduled_at": None,
        },
        {
            "name": "VIP Flash Sale — Early Access",
            "industry": "retail",
            "segment": "retail_customer",
            "status": "Sent",
            "goal": "Give top spenders 24hr early access to the spring sale",
            "email_subject": "VIP Early Access: Sale starts for you TOMORROW 🔑",
            "email_body": "<div><h2>Early access unlocked</h2><p>Shop 24 hours ahead with stackable rewards. Limited drops on designer footwear, smart home, and kitchen tech.</p><p><a href=\"https://launchpadmarketing.ai/retail/vip\"><strong>Enter the VIP sale</strong></a></p></div>",
            "sms_body": "LaunchPad Retail: VIP sale opens now. Use code VIPSPRING. Reply STOP to unsubscribe.",
            "scheduled_at": "2026-03-08T08:00:00",
            "mock_analytics": {
                "sent": 21,
                "open_rate": 61,
                "click_rate": 28,
                "unsubscribe_rate": 0.2,
                "sms_delivery_rate": 98,
                "recorded_at": "2026-03-08T08:00:00",
            },
        },
        {
            "name": "Abandoned Cart Recovery",
            "industry": "retail",
            "segment": "retail_customer",
            "status": "Draft",
            "goal": "Recover customers who left items in cart 24 hours ago",
            "email_subject": "You left something behind 🛒",
            "email_body": "<div><h2>Still thinking it over?</h2><p>Your curated picks are saved for another 12 hours. Complete checkout now and unlock free expedited shipping.</p><p><a href=\"https://launchpadmarketing.ai/retail/cart\"><strong>Return to my cart</strong></a></p></div>",
            "sms_body": "LaunchPad Retail: Items in your cart are almost gone. Checkout now. Reply STOP to unsubscribe.",
            "scheduled_at": None,
        },
        {
            "name": "March Energy Savings Report",
            "industry": "utilities",
            "segment": "utility_customer",
            "status": "Sent",
            "goal": "Monthly personalized energy usage summary with savings tips",
            "email_subject": "Your March energy report is ready ⚡",
            "email_body": "<div><h2>Your usage snapshot</h2><p>You used 12% less energy vs last month. See peak hours and three actions to trim another $18 from April’s bill.</p><p><a href=\"https://launchpadmarketing.ai/utilities/report\"><strong>View the full report</strong></a></p></div>",
            "sms_body": "LaunchPad Utilities: March report ready. See tips to cut next bill. Reply STOP to unsubscribe.",
            "scheduled_at": "2026-03-01T07:00:00",
            "mock_analytics": {
                "sent": 17,
                "open_rate": 29,
                "click_rate": 7,
                "unsubscribe_rate": 0.4,
                "sms_delivery_rate": 96,
                "recorded_at": "2026-03-01T07:00:00",
            },
        },
        {
            "name": "Smart Plan Upgrade Offer",
            "industry": "utilities",
            "segment": "utility_customer",
            "status": "Draft",
            "goal": "Promote smart energy plan to high-usage residential customers",
            "email_subject": "Cut your bill by 30% — switch to Smart Plan",
            "email_body": "<div><h2>Smart Plan now available</h2><p>Dynamic rates + VRV thermostat bundle. Upgrade in under five minutes and lock in a 12-month savings guarantee.</p><p><a href=\"https://launchpadmarketing.ai/utilities/smart-plan\"><strong>Explore Smart Plan</strong></a></p></div>",
            "sms_body": "LaunchPad Utilities: Reduce usage costs with the Smart Plan. Details inside. Reply STOP to unsubscribe.",
            "scheduled_at": None,
        },
        {
            "name": "Q2 Product Line Launch — B2B",
            "industry": "manufacturing",
            "segment": "manufacturing_client",
            "status": "Sent",
            "goal": "Announce new heavy equipment line to wholesale buyers",
            "email_subject": "Introducing the X-Series — built for your toughest jobs",
            "email_body": "<div><h2>Meet the X-Series Fleet</h2><p>Greater load capacity, faster hydraulic cycles, and built-in telematics. Early volume pricing is available for current partners.</p><p><a href=\"https://launchpadmarketing.ai/manufacturing/x-series\"><strong>Download the spec sheet</strong></a></p></div>",
            "sms_body": "LaunchPad Manufacturing: The X-Series is live. Request specs and demo slot now. Reply STOP to unsubscribe.",
            "scheduled_at": "2026-03-03T09:00:00",
            "mock_analytics": {
                "sent": 14,
                "open_rate": 52,
                "click_rate": 18,
                "unsubscribe_rate": 0.1,
                "sms_delivery_rate": 95,
                "recorded_at": "2026-03-03T09:00:00",
            },
        },
        {
            "name": "Maintenance Contract Renewal",
            "industry": "manufacturing",
            "segment": "manufacturing_client",
            "status": "Draft",
            "goal": "Remind clients 60 days before service contract expiry",
            "email_subject": "Your contract expires soon — renew & save 15%",
            "email_body": "<div><h2>Stay ahead of downtime</h2><p>Renew early and secure a 15% discount plus priority spares. Our team can stage technicians for your April shutdown.</p><p><a href=\"https://launchpadmarketing.ai/manufacturing/renewal\"><strong>Schedule renewal review</strong></a></p></div>",
            "sms_body": "LaunchPad Manufacturing: Renewal window is open. Lock in the 15% discount. Reply STOP to unsubscribe.",
            "scheduled_at": None,
        },
        {
            "name": "Birthday Club March Rewards",
            "industry": "restaurant",
            "segment": "restaurant_guest",
            "status": "Sent",
            "goal": "Send birthday month offers to loyalty members born in March",
            "email_subject": "Happy Birthday 🎂 — your free dessert is inside",
            "email_body": "<div><h2>Celebrate with us</h2><p>Enjoy a handcrafted dessert and sparkling toast on us anytime this month. Bring a friend and they dine with 20% off entrées.</p><p><a href=\"https://launchpadmarketing.ai/restaurant/birthday\"><strong>Reserve my birthday table</strong></a></p></div>",
            "sms_body": "LaunchPad Dining: Happy birthday! Dessert + toast on us this month. Reply STOP to unsubscribe.",
            "scheduled_at": "2026-03-01T11:00:00",
            "mock_analytics": {
                "sent": 19,
                "open_rate": 68,
                "click_rate": 34,
                "unsubscribe_rate": 0.1,
                "sms_delivery_rate": 99,
                "recorded_at": "2026-03-01T11:00:00",
            },
        },
        {
            "name": "Easter Weekend Special Menu",
            "industry": "restaurant",
            "segment": "restaurant_guest",
            "status": "Draft",
            "goal": "Promote Easter weekend set menu and drive table reservations",
            "email_subject": "Easter at LaunchPad — reserve your table now 🐣",
            "email_body": "<div><h2>Easter weekend tasting menu</h2><p>Celebrate with a six-course tasting, pairing flights, and kids’ pâtisserie workshop. Limited seatings remain.</p><p><a href=\"https://launchpadmarketing.ai/restaurant/easter\"><strong>Reserve Easter weekend</strong></a></p></div>",
            "sms_body": "LaunchPad Dining: Easter seatings are filling fast. Secure your table now. Reply STOP to unsubscribe.",
            "scheduled_at": None,
        },
        {
            "name": "Exam Season Intensive Promo",
            "industry": "education",
            "segment": "education_student",
            "status": "Sent",
            "goal": "Promote crash course to students 30 days before major exams",
            "email_subject": "30 days to your exam — are you ready? 📚",
            "email_body": "<div><h2>Intensive prep begins Monday</h2><p>Daily live drills, adaptive practice, and mentor feedback designed to raise scores by 150 points on average.</p><p><a href=\"https://launchpadmarketing.ai/education/intensive\"><strong>Claim your intensive seat</strong></a></p></div>",
            "sms_body": "LaunchPad Learning: Exam intensive begins Monday. Secure your seat. Reply STOP to unsubscribe.",
            "scheduled_at": "2026-03-07T08:00:00",
            "mock_analytics": {
                "sent": 16,
                "open_rate": 57,
                "click_rate": 22,
                "unsubscribe_rate": 0.3,
                "sms_delivery_rate": 97,
                "recorded_at": "2026-03-07T08:00:00",
            },
        },
        {
            "name": "Parent Weekly Progress Report",
            "industry": "education",
            "segment": "education_student",
            "status": "Draft",
            "goal": "Send weekly academic progress report to parents of K-12 students",
            "email_subject": "Your child's weekly progress report 🎓",
            "email_body": "<div><h2>Progress snapshot</h2><p>View attendance, assignment completion, and teacher notes for this week. Download the PDF summary for your records.</p><p><a href=\"https://launchpadmarketing.ai/education/progress\"><strong>Open the progress report</strong></a></p></div>",
            "sms_body": "LaunchPad Learning: This week’s progress report is ready to review. Reply STOP to unsubscribe.",
            "scheduled_at": None,
        },
    ]

    with get_conn() as conn:
        conn.executescript(
            """
            DELETE FROM contact_engagement_events;
            DELETE FROM campaign_analytics;
            DELETE FROM campaigns;
            DELETE FROM contacts;
            DELETE FROM sqlite_sequence WHERE name IN ('contacts', 'campaigns', 'campaign_analytics', 'contact_engagement_events');
            """
        )

        for contact in all_contacts:
            conn.execute(
                """
                INSERT INTO contacts (
                    name, email, phone, tags, company, industry,
                    created_at, last_opened_at, last_clicked_at,
                    total_campaigns_received, engagement_score
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    contact["name"],
                    contact["email"],
                    contact["phone"],
                    ",".join(contact["tags"]),
                    contact["company"],
                    contact["industry"],
                    contact["created_at"],
                    contact["last_opened_at"],
                    contact["last_clicked_at"],
                    contact["total_campaigns_received"],
                    contact["engagement_score"],
                ),
            )

        analytics_inserts = []
        for campaign in campaign_seeds:
            scheduled_at = campaign["scheduled_at"]
            created_at = scheduled_at or seed_timestamp
            cur = conn.execute(
                """
                INSERT INTO campaigns (
                  name, goal, segment, industry,
                  email_subject, email_body, sms_body,
                  scheduled_at, status, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    campaign["name"],
                    campaign["goal"],
                    campaign["segment"],
                    campaign["industry"],
                    campaign["email_subject"],
                    campaign["email_body"],
                    campaign["sms_body"],
                    scheduled_at,
                    campaign["status"],
                    created_at,
                ),
            )
            campaign_id = int(cur.lastrowid)
            if campaign["status"].lower() == "sent" and "mock_analytics" in campaign:
                metrics = campaign["mock_analytics"]
                sent_count = int(metrics["sent"])
                open_rate = round(float(metrics["open_rate"]) / 100.0, 3)
                click_rate = round(float(metrics["click_rate"]) / 100.0, 3)
                unsubscribe_rate = round(float(metrics["unsubscribe_rate"]) / 100.0, 4)
                sms_delivery_rate = round(float(metrics["sms_delivery_rate"]) / 100.0, 3)
                opens_by_hour = _generate_opens_by_hour(int(round(sent_count * open_rate)))
                recorded_at = metrics.get("recorded_at", created_at)

                analytics_inserts.append(
                    (
                        campaign_id,
                        open_rate,
                        click_rate,
                        unsubscribe_rate,
                        sms_delivery_rate,
                        sent_count,
                        json.dumps(opens_by_hour),
                        "CTA Button",
                        recorded_at,
                    )
                )

        if analytics_inserts:
            conn.executemany(
                """
                INSERT INTO campaign_analytics (
                  campaign_id, open_rate, click_rate, unsubscribe_rate, sms_delivery_rate,
                  sent_count, opens_by_hour, top_clicked_link, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                analytics_inserts,
            )
