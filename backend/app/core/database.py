from collections.abc import Generator
from typing import Any

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings

db_url = settings.sqlalchemy_database_url
engine_kwargs: dict[str, Any] = {"pool_pre_ping": True}
if db_url.startswith("postgresql"):
    engine_kwargs["pool_recycle"] = 300
    engine_kwargs["connect_args"] = {"prepare_threshold": None}

engine = create_engine(db_url, **engine_kwargs)
SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
