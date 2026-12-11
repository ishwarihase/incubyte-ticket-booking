"""Data access for events."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import select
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
