"""Tests for GET /api/events/search."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from tests.test_events import create_event

SEARCH = "/api/events/search"


def days_from_now(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def seed(client, admin_headers) -> None:
    create_event(
        client,
        admin_headers,
        event_code="CONC-100",
        name="Midnight Fusion Live",
        venue="Phoenix Arena, Pune",
        category="concert",
        ticket_price=1499.00,
        starts_at=days_from_now(5),
    )
    create_event(
        client,
        admin_headers,
        event_code="CONF-200",
        name="PyCon India",
        venue="Hyderabad International Centre",
        category="conference",
        ticket_price=3500.00,
        starts_at=days_from_now(30),
    )
    create_event(
        client,
        admin_headers,
        event_code="SPRT-300",
        name="Ranji Trophy Final",
        venue="MCA Stadium, Pune",
        category="sports",
        ticket_price=650.00,
        starts_at=days_from_now(60),
    )


def search(client, headers, **params) -> list[dict]:
    response = client.get(SEARCH, params=params, headers=headers)
    assert response.status_code == 200, response.text
    return response.json()


def test_search_by_name_is_case_insensitive(client, admin_headers):
    seed(client, admin_headers)

    results = search(client, admin_headers, name="fusion")

    assert [event["name"] for event in results] == ["Midnight Fusion Live"]


def test_search_by_venue(client, admin_headers):
    seed(client, admin_headers)

    results = search(client, admin_headers, venue="pune")

    assert {event["event_code"] for event in results} == {"CONC-100", "SPRT-300"}


def test_search_by_category(client, admin_headers):
    seed(client, admin_headers)

    results = search(client, admin_headers, category="conference")

    assert [event["event_code"] for event in results] == ["CONF-200"]


def test_search_by_date_range(client, admin_headers):
    seed(client, admin_headers)

    results = search(client, admin_headers, date_from=days_from_now(20), date_to=days_from_now(45))

    assert [event["event_code"] for event in results] == ["CONF-200"]


def test_search_by_price_range(client, admin_headers):
    seed(client, admin_headers)

    results = search(client, admin_headers, min_price=600, max_price=2000)

    assert {event["event_code"] for event in results} == {"CONC-100", "SPRT-300"}


def test_search_combines_filters(client, admin_headers):
    seed(client, admin_headers)

    results = search(client, admin_headers, venue="pune", max_price=1000)

    assert [event["event_code"] for event in results] == ["SPRT-300"]


def test_search_returns_an_empty_list_when_nothing_matches(client, admin_headers):
    seed(client, admin_headers)

    assert search(client, admin_headers, name="nothing-like-this") == []


def test_search_with_no_filters_returns_every_event(client, admin_headers):
    seed(client, admin_headers)

    assert len(search(client, admin_headers)) == 3


def test_search_requires_authentication(client):
    assert client.get(SEARCH).status_code == 401
