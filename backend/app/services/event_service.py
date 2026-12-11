"""Event rules: who may change events and what makes an event valid."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.errors import ConflictError, NotFoundError
from app.models import Event
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreate, EventUpdate


class EventService:
    """Coordinates event use cases on top of the repository."""

    def __init__(self, session: Session) -> None:
        self._events = EventRepository(session)

    def create(self, payload: EventCreate) -> Event:
        self._reject_taken_code(payload.event_code)
        event = Event(
            event_code=payload.event_code,
            name=payload.name,
            venue=payload.venue,
            category=payload.category,
            starts_at=payload.starts_at,
            ticket_price=payload.ticket_price,
            seats_available=payload.seats_available,
        )
        return self._events.add(event)

    def update(self, event_id: int, payload: EventUpdate) -> Event:
        event = self.get(event_id)
        changes = payload.model_dump(exclude_unset=True)

        if "event_code" in changes:
            self._reject_taken_code(changes["event_code"], ignore_id=event.id)

        for field, value in changes.items():
            setattr(event, field, value)
        return self._events.save(event)

    def add_seats(self, event_id: int, seats: int) -> Event:
        """Increase an event's capacity; existing bookings are untouched."""
        event = self.get(event_id)
        event.seats_available += seats
        return self._events.save(event)

    def delete(self, event_id: int) -> None:
        self._events.delete(self.get(event_id))

    def get(self, event_id: int) -> Event:
        event = self._events.get_by_id(event_id)
        if event is None:
            raise NotFoundError("Event not found.")
        return event

    def list_upcoming(self) -> list[Event]:
        return self._events.list_upcoming()

    def search(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]:
        """Search by any combination of the filters the brief asks for."""
        return self._events.search(
            name=name,
            venue=venue,
            category=category,
            date_from=date_from,
            date_to=date_to,
            min_price=min_price,
            max_price=max_price,
        )

    def _reject_taken_code(self, event_code: str, ignore_id: int | None = None) -> None:
        existing = self._events.get_by_code(event_code)
        if existing is not None and existing.id != ignore_id:
            raise ConflictError(f"Event code '{event_code}' is already in use by another event.")
