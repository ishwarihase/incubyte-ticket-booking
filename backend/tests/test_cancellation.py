"""Tests for cancelling a booking."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Booking
from tests.test_bookings import book, seats_left
from tests.test_events import create_event


def cancel(client, headers, booking_id: int):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


def other_user_headers(client) -> dict[str, str]:
    client.post(
        "/api/auth/register",
        json={"name": "Neha Rao", "email": "neha@example.com", "password": "sup3rsecret"},
    )
    token = client.post(
        "/api/auth/login", json={"email": "neha@example.com", "password": "sup3rsecret"}
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_owner_can_cancel_and_seats_come_back(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10)
    booking = book(client, user_headers, event["id"], 3).json()
    assert seats_left(event["id"]) == 7

    response = cancel(client, user_headers, booking["id"])

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "cancelled"
    assert body["cancelled_at"] is not None
    assert body["can_cancel"] is False
    assert seats_left(event["id"]) == 10


def test_a_booking_cannot_be_cancelled_twice(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10)
    booking = book(client, user_headers, event["id"], 2).json()
    cancel(client, user_headers, booking["id"])

    response = cancel(client, user_headers, booking["id"])

    assert response.status_code == 409
    assert "already" in response.json()["detail"].lower()
    assert seats_left(event["id"]) == 10


def test_only_the_owner_can_cancel(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10)
    booking = book(client, user_headers, event["id"], 2).json()

    response = cancel(client, other_user_headers(client), booking["id"])

    assert response.status_code == 403
    with SessionLocal() as session:
        stored = session.execute(select(Booking).where(Booking.id == booking["id"])).scalar_one()
    assert stored.status == "confirmed"
    assert seats_left(event["id"]) == 8


def test_a_booking_cannot_be_cancelled_once_the_event_has_started(
    client, admin_headers, user_headers
):
    event = create_event(client, admin_headers, seats_available=10)
    booking = book(client, user_headers, event["id"], 2).json()

    past = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    client.put(f"/api/events/{event['id']}", json={"starts_at": past}, headers=admin_headers)

    response = cancel(client, user_headers, booking["id"])

    assert response.status_code == 400
    assert seats_left(event["id"]) == 8


def test_cancelling_a_missing_booking_returns_404(client, user_headers):
    assert cancel(client, user_headers, 424242).status_code == 404


def test_cancelling_requires_authentication(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10)
    booking = book(client, user_headers, event["id"], 1).json()

    assert client.post(f"/api/bookings/{booking['id']}/cancel").status_code == 401


def test_returned_seats_can_be_booked_by_someone_else(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=2)
    booking = book(client, user_headers, event["id"], 2).json()
    assert seats_left(event["id"]) == 0

    cancel(client, user_headers, booking["id"])

    response = book(client, other_user_headers(client), event["id"], 2)
    assert response.status_code == 201
    assert seats_left(event["id"]) == 0


def test_my_bookings_shows_the_cancelled_status(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=5)
    booking = book(client, user_headers, event["id"], 1).json()
    cancel(client, user_headers, booking["id"])

    mine = client.get("/api/bookings/me", headers=user_headers).json()

    assert mine[0]["status"] == "cancelled"
    assert mine[0]["can_cancel"] is False
