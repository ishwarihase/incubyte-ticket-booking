"""Tests for registration, login and token-protected access."""

from __future__ import annotations

from sqlalchemy import select

from app.core.security import verify_password
from app.database import SessionLocal
from app.models import User

REGISTER = "/api/auth/register"
LOGIN = "/api/auth/login"
ME = "/api/auth/me"


def register(client, *, email="asha@example.com", password="sup3rsecret", name="Asha"):
    return client.post(REGISTER, json={"name": name, "email": email, "password": password})


def test_register_returns_token_and_public_user(client):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["user"]["name"] == "Asha"
    assert body["user"]["email"] == "asha@example.com"
    assert body["user"]["role"] == "user"


def test_register_never_leaks_the_password(client):
    body = register(client).json()

    assert "password" not in body["user"]
    assert "password_hash" not in body["user"]


def test_register_stores_a_hashed_password(client):
    register(client)

    with SessionLocal() as session:
        user = session.execute(select(User)).scalar_one()
    assert user.password_hash != "sup3rsecret"
    assert verify_password("sup3rsecret", user.password_hash)


def test_register_rejects_duplicate_email(client):
    register(client)

    response = register(client, name="Asha Again")

    assert response.status_code == 409
    assert "already" in response.json()["detail"].lower()


def test_register_rejects_invalid_email(client):
    response = register(client, email="not-an-email")

    assert response.status_code == 422


def test_register_rejects_short_password(client):
    response = register(client, password="short")

    assert response.status_code == 422


def test_login_returns_a_usable_token(client):
    register(client)

    response = client.post(LOGIN, json={"email": "asha@example.com", "password": "sup3rsecret"})

    assert response.status_code == 200
    token = response.json()["access_token"]
    me = client.get(ME, headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "asha@example.com"


def test_login_rejects_wrong_password(client):
    register(client)

    response = client.post(LOGIN, json={"email": "asha@example.com", "password": "wrongpass1"})

    assert response.status_code == 401


def test_login_rejects_unknown_email(client):
    response = client.post(LOGIN, json={"email": "ghost@example.com", "password": "sup3rsecret"})

    assert response.status_code == 401


def test_me_requires_a_token(client):
    assert client.get(ME).status_code == 401


def test_me_rejects_a_garbage_token(client):
    response = client.get(ME, headers={"Authorization": "Bearer not-a-real-token"})

    assert response.status_code == 401
