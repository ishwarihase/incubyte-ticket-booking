"""Tests for the admin add-seats endpoint."""

from __future__ import annotations

from tests.test_bookings import book, seats_left
from tests.test_events import create_event


def add_seats(client, headers, event_id: int, seats):
    return client.post(f"/api/events/{event_id}/add-seats", json={"seats": seats}, headers=headers)


def test_admin_can_add_seats(client, admin_headers):
    event = create_event(client, admin_headers, seats_available=5)

    response = add_seats(client, admin_headers, event["id"], 50)

    assert response.status_code == 200
    assert response.json()["seats_available"] == 55
    assert seats_left(event["id"]) == 55


def test_adding_seats_reopens_a_sold_out_event(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=1)
    book(client, user_headers, event["id"], 1)
    assert seats_left(event["id"]) == 0

    add_seats(client, admin_headers, event["id"], 10)

    assert book(client, user_headers, event["id"], 2).status_code == 201
    assert seats_left(event["id"]) == 8


def test_adding_seats_requires_admin(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, seats_available=5)

    response = add_seats(client, user_headers, event["id"], 10)

    assert response.status_code == 403
    assert seats_left(event["id"]) == 5


def test_adding_seats_requires_authentication(client, admin_headers):
    event = create_event(client, admin_headers, seats_available=5)

    response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 10})

    assert response.status_code == 401


def test_zero_or_negative_seats_are_rejected(client, admin_headers):
    event = create_event(client, admin_headers, seats_available=5)

    assert add_seats(client, admin_headers, event["id"], 0).status_code == 422
    assert add_seats(client, admin_headers, event["id"], -3).status_code == 422
    assert seats_left(event["id"]) == 5


def test_adding_seats_to_a_missing_event_returns_404(client, admin_headers):
    assert add_seats(client, admin_headers, 77777, 5).status_code == 404
