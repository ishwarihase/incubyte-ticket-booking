"""Data access for bookings."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Booking


class BookingRepository:
    """All persistence for :class:`Booking` lives here."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def get_by_id(self, booking_id: int) -> Booking | None:
        return self._session.get(Booking, booking_id)

    def list_for_user(self, user_id: int) -> list[Booking]:
        """Newest first, with the event eagerly loaded for the response."""
        statement = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return list(self._session.execute(statement).scalars())

    def add(self, booking: Booking) -> Booking:
        self._session.add(booking)
        self._session.commit()
        self._session.refresh(booking)
        return booking

    def save(self, booking: Booking) -> Booking:
        self._session.commit()
        self._session.refresh(booking)
        return booking
