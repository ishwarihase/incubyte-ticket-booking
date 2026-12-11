"""Tests for booking tickets and listing your own bookings."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from sqlalchemy import select

from app.database import SessionLocal
from app.models import Event
from tests.test_events import create_event

MY_BOOKINGS = "/api/bookings/me"


def book(client, headers, event_id: int, tickets):
    return client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)


def seats_left(event_id: int) -> int:
    with SessionLocal() as session:
        return session.execute(select(Event).where(Event.id == event_id)).scalar_one().seats_available


def test_booking_returns_the_full_booking_record(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10, ticket_price=1499.00)

    response = book(client, user_headers, event["id"], 2)

    assert response.status_code == 201
    body = response.json()
    assert body["tickets"] == 2
    assert body["total_price"] == 2998.0
    assert body["status"] == "confirmed"
    assert body["booked_at"].endswith("+00:00")
    assert body["event"]["id"] == event["id"]
    assert body["can_cancel"] is True


def test_booking_reduces_the_seats_available(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10)

    book(client, user_headers, event["id"], 3)

    assert seats_left(event["id"]) == 7


def test_booking_all_remaining_seats_marks_the_event_sold_out(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=4)

    book(client, user_headers, event["id"], 4)

    refreshed = client.get(f"/api/events/{event['id']}", headers=user_headers).json()
    assert refreshed["seats_available"] == 0
    assert refreshed["is_sold_out"] is True


def test_total_price_is_frozen_at_booking_time(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10, ticket_price=1000.00)
    booking = book(client, user_headers, event["id"], 2).json()

    client.put(f"/api/events/{event['id']}", json={"ticket_price": 5000.00}, headers=admin_headers)

    mine = client.get(MY_BOOKINGS, headers=user_headers).json()
    assert mine[0]["id"] == booking["id"]
    assert mine[0]["total_price"] == 2000.0
    assert mine[0]["event"]["ticket_price"] == 5000.0


def test_booking_more_tickets_than_seats_left_is_rejected(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=3)

    response = book(client, user_headers, event["id"], 4)

    assert response.status_code == 400
    assert "seat" in response.json()["detail"].lower()
    assert seats_left(event["id"]) == 3


def test_zero_tickets_is_rejected(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=3)

    response = book(client, user_headers, event["id"], 0)

    assert response.status_code == 422
    assert seats_left(event["id"]) == 3


def test_negative_tickets_are_rejected(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=3)

    response = book(client, user_headers, event["id"], -2)

    assert response.status_code == 422
    assert seats_left(event["id"]) == 3


def test_fractional_tickets_are_rejected(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=3)

    response = book(client, user_headers, event["id"], 1.5)

    assert response.status_code == 422
    assert seats_left(event["id"]) == 3


def test_a_past_event_cannot_be_booked(client, admin_headers, user_headers):
    yesterday = datetime.now(timezone.utc) - timedelta(days=1)
    event = create_event(
        client, admin_headers, seats_available=5, starts_at=yesterday.isoformat()
    )

    response = book(client, user_headers, event["id"], 1)

    assert response.status_code == 400
    assert "started" in response.json()["detail"].lower() or "past" in response.json()["detail"].lower()
    assert seats_left(event["id"]) == 5


def test_booking_a_missing_event_returns_404(client, user_headers):
    assert book(client, user_headers, 98765, 1).status_code == 404


def test_booking_requires_authentication(client, admin_headers):
    event = create_event(client, admin_headers)

    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1})

    assert response.status_code == 401


def test_my_bookings_lists_only_my_bookings_newest_first(client, admin_headers, user_headers):
    first = create_event(client, admin_headers, event_code="AAA-1", name="First Show")
    second = create_event(client, admin_headers, event_code="BBB-2", name="Second Show")
    book(client, user_headers, first["id"], 1)
    book(client, user_headers, second["id"], 2)

    client.post(
        "/api/auth/register",
        json={"name": "Someone Else", "email": "other@example.com", "password": "sup3rsecret"},
    )
    other_token = client.post(
        "/api/auth/login",
        json={"email": "other@example.com", "password": "sup3rsecret"},
    ).json()["access_token"]
    book(client, {"Authorization": f"Bearer {other_token}"}, first["id"], 5)

    mine = client.get(MY_BOOKINGS, headers=user_headers).json()

    assert len(mine) == 2
    assert mine[0]["event"]["name"] == "Second Show"
    assert mine[1]["event"]["name"] == "First Show"


def test_my_bookings_requires_authentication(client):
    assert client.get(MY_BOOKINGS).status_code == 401


def test_a_booking_is_priced_with_two_decimals(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=10, ticket_price=199.99)

    body = book(client, user_headers, event["id"], 3).json()

    assert body["total_price"] == 599.97
