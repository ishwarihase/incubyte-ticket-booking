"""Shared pytest fixtures.

The environment is pointed at a throw-away SQLite file *before* the app is
imported, so every test exercises the real engine, session factory and
dependency wiring instead of mocks.
"""

from __future__ import annotations

import os
import tempfile

_TMP_DIR = tempfile.mkdtemp(prefix="ticketbox-tests-")
os.environ["DATABASE_URL"] = f"sqlite:///{_TMP_DIR}/test.db"
os.environ["SECRET_KEY"] = "test-secret-key-that-is-long-enough-for-hs256"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from sqlalchemy import select  # noqa: E402

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.models import User, UserRole  # noqa: E402
from app.main import create_app  # noqa: E402


@pytest.fixture(autouse=True)
def clean_database():
    """Give every test a schema with no rows in it."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture()
def client() -> TestClient:
    with TestClient(create_app()) as test_client:
        yield test_client


def promote_to_admin(email: str) -> None:
    """Flip a registered user to the admin role, as the seed script does."""
    with SessionLocal() as session:
        user = session.execute(select(User).where(User.email == email)).scalar_one()
        user.role = UserRole.ADMIN.value
        session.commit()


@pytest.fixture()
def user_headers(client) -> dict[str, str]:
    response = client.post(
        "/api/auth/register",
        json={"name": "Ravi Kumar", "email": "ravi@example.com", "password": "sup3rsecret"},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def admin_headers(client) -> dict[str, str]:
    response = client.post(
        "/api/auth/register",
        json={"name": "Admin User", "email": "admin@example.com", "password": "sup3rsecret"},
    )
    token = response.json()["access_token"]
    promote_to_admin("admin@example.com")
    return {"Authorization": f"Bearer {token}"}
