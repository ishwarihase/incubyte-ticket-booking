"""Event routes.

Order matters: the literal ``/search`` path is declared before ``/{event_id}``
so it is never mistaken for an id.
"""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_admin
from app.database import get_db
from app.models import Booking, Event, User
from app.schemas.booking import BookingPublic, BookingRequest
from app.schemas.event import AddSeatsRequest, EventCreate, EventPublic, EventUpdate
from app.services.booking_service import BookingService
from app.services.event_service import EventService

router = APIRouter(prefix="/events", tags=["events"])


@router.get("", response_model=list[EventPublic])
def list_upcoming_events(
    session: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[Event]:
    """Every event that has not started yet, soonest first."""
    return EventService(session).list_upcoming()


@router.get("/search", response_model=list[EventPublic])
def search_events(
    name: str | None = Query(default=None, max_length=200, description="Part of the event name"),
    venue: str | None = Query(default=None, max_length=200, description="Part of the venue"),
    category: str | None = Query(default=None, max_length=60, description="Exact category"),
    date_from: datetime | None = Query(default=None, description="Earliest start time (ISO 8601)"),
    date_to: datetime | None = Query(default=None, description="Latest start time (ISO 8601)"),
    min_price: Decimal | None = Query(default=None, ge=0, description="Lowest ticket price"),
    max_price: Decimal | None = Query(default=None, ge=0, description="Highest ticket price"),
    session: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[Event]:
    """Search events by name, venue, category, date range and price range.

    Filters combine with AND; anything left out is ignored.
    """
    return EventService(session).search(
        name=name,
        venue=venue,
        category=category,
        date_from=date_from,
        date_to=date_to,
        min_price=min_price,
        max_price=max_price,
    )


@router.post("/{event_id}/book", response_model=BookingPublic, status_code=status.HTTP_201_CREATED)
def book_tickets(
    event_id: int,
    payload: BookingRequest,
    session: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Booking:
    """Book tickets for an event, reducing the seats available."""
    return BookingService(session).book(user, event_id, payload.tickets)


@router.post("/{event_id}/add-seats", response_model=EventPublic)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    session: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Event:
    """Add seats to an event. Administrators only."""
    return EventService(session).add_seats(event_id, payload.seats)


@router.get("/{event_id}", response_model=EventPublic)
def get_event(
    event_id: int,
    session: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Event:
    return EventService(session).get(event_id)


@router.post("", response_model=EventPublic, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    session: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Event:
    """Add a new event. Administrators only."""
    return EventService(session).create(payload)


@router.put("/{event_id}", response_model=EventPublic)
def update_event(
    event_id: int,
    payload: EventUpdate,
    session: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Event:
    """Update any subset of an event's fields. Administrators only."""
    return EventService(session).update(event_id, payload)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    session: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Response:
    """Remove an event. Administrators only."""
    EventService(session).delete(event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
