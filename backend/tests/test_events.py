"""Tests for the admin event endpoints and the event listing."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest

EVENTS = "/api/events"


def payload(**overrides) -> dict:
    """A valid event payload, with room to override any field."""
    starts_at = datetime.now(timezone.utc) + timedelta(days=10)
    base = {
        "event_code": "CONC-001",
        "name": "Midnight Fusion Live",
        "venue": "Phoenix Arena, Pune",
        "category": "concert",
        "starts_at": starts_at.isoformat(),
        "ticket_price": 1499.00,
        "seats_available": 120,
    }
    base.update(overrides)
    return base


def create_event(client, admin_headers, **overrides) -> dict:
    response = client.post(EVENTS, json=payload(**overrides), headers=admin_headers)
    assert response.status_code == 201, response.text
    return response.json()


def test_admin_can_create_an_event(client, admin_headers):
    body = create_event(client, admin_headers)

    assert body["event_code"] == "CONC-001"
    assert body["name"] == "Midnight Fusion Live"
    assert body["venue"] == "Phoenix Arena, Pune"
    assert body["category"] == "concert"
    assert body["seats_available"] == 120
    assert body["ticket_price"] == 1499.0
    assert body["id"] > 0
    assert body["is_past"] is False
    assert body["is_sold_out"] is False


def test_starts_at_comes_back_as_utc(client, admin_headers):
    body = create_event(client, admin_headers)

    assert body["starts_at"].endswith("+00:00") or body["starts_at"].endswith("Z")


def test_event_code_is_normalised_to_upper_case(client, admin_headers):
    body = create_event(client, admin_headers, event_code=" conc-002 ")

    assert body["event_code"] == "CONC-002"


def test_creating_an_event_requires_authentication(client):
    assert client.post(EVENTS, json=payload()).status_code == 401


def test_creating_an_event_requires_admin(client, user_headers):
    response = client.post(EVENTS, json=payload(), headers=user_headers)

    assert response.status_code == 403


def test_duplicate_event_code_is_rejected(client, admin_headers):
    create_event(client, admin_headers)

    response = client.post(EVENTS, json=payload(name="Another Show"), headers=admin_headers)

    assert response.status_code == 409
    assert "code" in response.json()["detail"].lower()


def test_duplicate_event_code_is_rejected_regardless_of_case(client, admin_headers):
    create_event(client, admin_headers)

    response = client.post(EVENTS, json=payload(event_code="conc-001"), headers=admin_headers)

    assert response.status_code == 409


@pytest.mark.parametrize(
    "overrides",
    [
        {"name": ""},
        {"ticket_price": -10},
        {"seats_available": -1},
        {"starts_at": "not-a-date"},
        {"event_code": ""},
    ],
)
def test_invalid_event_payloads_are_rejected(client, admin_headers, overrides):
    response = client.post(EVENTS, json=payload(**overrides), headers=admin_headers)

    assert response.status_code == 422


def test_admin_can_update_an_event(client, admin_headers):
    event = create_event(client, admin_headers)

    response = client.put(
        f"{EVENTS}/{event['id']}",
        json={"name": "Midnight Fusion Live (Encore)", "ticket_price": 1999.50},
        headers=admin_headers,
    )

    assert response.status_code == 200
    body = response.json()
    assert body["name"] == "Midnight Fusion Live (Encore)"
    assert body["ticket_price"] == 1999.5
    assert body["venue"] == event["venue"]


def test_update_cannot_steal_an_existing_event_code(client, admin_headers):
    create_event(client, admin_headers)
    second = create_event(client, admin_headers, event_code="CONF-777", category="conference")

    response = client.put(
        f"{EVENTS}/{second['id']}", json={"event_code": "CONC-001"}, headers=admin_headers
    )

    assert response.status_code == 409


def test_update_of_a_missing_event_returns_404(client, admin_headers):
    response = client.put(f"{EVENTS}/9999", json={"name": "Ghost"}, headers=admin_headers)

    assert response.status_code == 404


def test_update_requires_admin(client, admin_headers, user_headers):
    event = create_event(client, admin_headers)

    response = client.put(f"{EVENTS}/{event['id']}", json={"name": "Nope"}, headers=user_headers)

    assert response.status_code == 403


def test_admin_can_delete_an_event(client, admin_headers):
    event = create_event(client, admin_headers)

    response = client.delete(f"{EVENTS}/{event['id']}", headers=admin_headers)

    assert response.status_code == 204
    assert client.get(f"{EVENTS}/{event['id']}", headers=admin_headers).status_code == 404


def test_delete_of_a_missing_event_returns_404(client, admin_headers):
    assert client.delete(f"{EVENTS}/4321", headers=admin_headers).status_code == 404


def test_delete_requires_admin(client, admin_headers, user_headers):
    event = create_event(client, admin_headers)

    assert client.delete(f"{EVENTS}/{event['id']}", headers=user_headers).status_code == 403


def test_listing_returns_upcoming_events_only(client, admin_headers):
    past = datetime.now(timezone.utc) - timedelta(days=2)
    create_event(client, admin_headers, event_code="PAST-1", name="Old Show", starts_at=past.isoformat())
    create_event(client, admin_headers, event_code="SOON-1", name="Soon Show")

    response = client.get(EVENTS, headers=admin_headers)

    assert response.status_code == 200
    names = [event["name"] for event in response.json()]
    assert names == ["Soon Show"]


def test_listing_is_sorted_by_start_time(client, admin_headers):
    soon = datetime.now(timezone.utc) + timedelta(days=2)
    later = datetime.now(timezone.utc) + timedelta(days=20)
    create_event(client, admin_headers, event_code="LATE-1", name="Later", starts_at=later.isoformat())
    create_event(client, admin_headers, event_code="SOON-2", name="Sooner", starts_at=soon.isoformat())

    names = [event["name"] for event in client.get(EVENTS, headers=admin_headers).json()]

    assert names == ["Sooner", "Later"]


def test_listing_requires_authentication(client):
    assert client.get(EVENTS).status_code == 401
