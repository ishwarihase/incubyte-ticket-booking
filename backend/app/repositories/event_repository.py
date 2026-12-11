"""Data access for events."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.core.timeutils import utcnow
from app.models import Event


class EventRepository:
    """All persistence for :class:`Event` lives here."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def get_by_id(self, event_id: int) -> Event | None:
        return self._session.get(Event, event_id)

    def get_by_code(self, event_code: str) -> Event | None:
        statement = select(Event).where(Event.event_code == event_code)
        return self._session.execute(statement).scalar_one_or_none()

    def list_upcoming(self, now: datetime | None = None) -> list[Event]:
        statement = (
            select(Event).where(Event.starts_at >= (now or utcnow())).order_by(Event.starts_at)
        )
        return list(self._session.execute(statement).scalars())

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
        """Return events matching every filter that was supplied."""
        statement: Select = select(Event)
        if name:
            statement = statement.where(Event.name.ilike(f"%{name}%"))
        if venue:
            statement = statement.where(Event.venue.ilike(f"%{venue}%"))
        if category:
            statement = statement.where(Event.category == category.lower())
        if date_from is not None:
            statement = statement.where(Event.starts_at >= date_from)
        if date_to is not None:
            statement = statement.where(Event.starts_at <= date_to)
        if min_price is not None:
            statement = statement.where(Event.ticket_price >= min_price)
        if max_price is not None:
            statement = statement.where(Event.ticket_price <= max_price)
        statement = statement.order_by(Event.starts_at)
        return list(self._session.execute(statement).scalars())

    def add(self, event: Event) -> Event:
        self._session.add(event)
        self._session.commit()
        self._session.refresh(event)
        return event

    def save(self, event: Event) -> Event:
        self._session.commit()
        self._session.refresh(event)
        return event

    def delete(self, event: Event) -> None:
        self._session.delete(event)
        self._session.commit()
