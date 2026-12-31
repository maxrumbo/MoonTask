import os
from collections.abc import Generator
from urllib.parse import urlparse, urlunparse

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.core.database import Base, get_db
from app.main import create_app
from app.seed import seed_database


def _build_test_database_url() -> str:
    override = os.getenv("TEST_DATABASE_URL")
    if override:
        return override
    parsed = urlparse(settings.DATABASE_URL)
    db_name = parsed.path.lstrip("/") or "moontask"
    test_db_name = db_name if db_name.endswith("_test") else f"{db_name}_test"
    return urlunparse(parsed._replace(path=f"/{test_db_name}"))


def _ensure_database_exists(test_url: str) -> None:
    parsed = urlparse(test_url)
    target_db = parsed.path.lstrip("/")
    admin_url = urlunparse(parsed._replace(path="/postgres"))
    admin_engine = create_engine(admin_url, isolation_level="AUTOCOMMIT")
    try:
        with admin_engine.connect() as conn:
            exists = conn.execute(
                text("SELECT 1 FROM pg_database WHERE datname = :name"),
                {"name": target_db},
            ).scalar_one_or_none()
            if not exists:
                conn.execute(text(f'CREATE DATABASE "{target_db}"'))
    finally:
        admin_engine.dispose()


@pytest.fixture(scope="session")
def test_engine():
    test_url = _build_test_database_url()
    _ensure_database_exists(test_url)
    engine = create_engine(test_url, pool_pre_ping=True)
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session(test_engine) -> Generator[Session, None, None]:
    testing_session = sessionmaker(
        bind=test_engine,
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
    )
    with testing_session() as db:
        db.execute(text("TRUNCATE TABLE tasks, users RESTART IDENTITY CASCADE"))
        db.commit()
        yield db


@pytest.fixture
def seeded_db(db_session: Session) -> Session:
    seed_database(db_session)
    return db_session


@pytest.fixture
def client(seeded_db: Session) -> Generator[TestClient, None, None]:
    app = create_app()

    def override_get_db() -> Generator[Session, None, None]:
        yield seeded_db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def auth_headers(client: TestClient) -> dict[str, str]:
    response = client.post(
        "/api/auth/login",
        json={"username": "admin", "password": "password123"},
    )
    assert response.status_code == 200
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
