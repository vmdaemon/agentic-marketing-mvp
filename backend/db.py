from __future__ import annotations

import os
from contextlib import contextmanager
from dataclasses import dataclass

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker


@dataclass(frozen=True)
class DbConfig:
    database_url: str


def load_db_config() -> DbConfig:
    url = os.getenv("DATABASE_URL", "").strip()
    if not url:
        raise RuntimeError(
            "DATABASE_URL is required (managed Postgres). Example: "
            "postgresql+psycopg://user:pass@host:5432/dbname?sslmode=require"
        )
    return DbConfig(database_url=url)


def create_db_engine(cfg: DbConfig) -> Engine:
    # sync engine; workers can use the same.
    return create_engine(
        cfg.database_url,
        pool_pre_ping=True,
        future=True,
    )


_ENGINE: Engine | None = None
_SessionLocal: sessionmaker[Session] | None = None


def init_engine() -> None:
    global _ENGINE, _SessionLocal
    if _ENGINE is not None and _SessionLocal is not None:
        return
    cfg = load_db_config()
    _ENGINE = create_db_engine(cfg)
    _SessionLocal = sessionmaker(bind=_ENGINE, autocommit=False, autoflush=False)


def get_engine() -> Engine:
    if _ENGINE is None:
        init_engine()
    assert _ENGINE is not None
    return _ENGINE


def get_sessionmaker() -> sessionmaker[Session]:
    if _SessionLocal is None:
        init_engine()
    assert _SessionLocal is not None
    return _SessionLocal


@contextmanager
def session_scope() -> Session:
    SessionLocal = get_sessionmaker()
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
